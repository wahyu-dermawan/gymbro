/**
 * Pillar 1: Smart Rep, Calibrated RIR & Neuromuscular Fatigue Auto-Regulation
 *
 * Grounded in:
 * - Refalo et al., 2023 (PMC9935748): Momentary failure not superior to non-failure for hypertrophy (ES=0.12, p=0.343).
 * - Grgic et al., 2022 (PMC9068575): Non-failure favored strength when volume non-equated (ES=-0.32); small failure edge in trained hypertrophy (ES=0.15).
 * - Hickmott et al., 2022 (PMC8762534): VL <= 25% beat >25% for strength (+2.32 kg, p=0.02); >25% beat <=20% for hypertrophy (+0.64 cm2, p=0.03) but no difference vs 20-25% (p=0.28).
 * - Jukic et al., 2023 (PMC9807551): 20% VL ~ 50% max reps in squat; 40-50% VL ~ near failure; high VL hurts CMJ/sprint/velocity and delays recovery past 48h.
 * - Steele et al., 2017 (PMC5712461): Humans underpredict reps to failure with SEM = 2.64-3.38 reps, improving with experience.
 */

import { BME_SYNTHESIS_PARAMS, JOURNAL_CONSTANTS } from './constants.ts';
import type {
  EvaluatedSet,
  ExerciseDefinition,
  ExperienceLevel,
  LoggedSetInput,
  NextSetRecommendation,
  ReadinessOutput,
  RirCalibrationState,
  TrainingGoal,
} from './types.ts';

/**
 * Compute effective biomechanical load in kg.
 * For bodyweight/calisthenics exercises, combines bodyMassKg * bodyweightLoadFraction + external added load.
 */
export function computeEffectiveLoadKg(
  externalLoadKg: number,
  exercise?: ExerciseDefinition,
  bodyMassKg = 75,
): number {
  const bwPart =
    exercise?.bodyweightLoadFraction !== undefined
      ? bodyMassKg * exercise.bodyweightLoadFraction
      : 0;
  return Number(Math.max(0, bwPart + Math.max(0, externalLoadKg)).toFixed(2));
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function roundToIncrement(value: number, increment: number): number {
  if (increment <= 0) return Number(value.toFixed(1));
  return Math.round(value / increment) * increment;
}

export function createInitialRirCalibration(experience: ExperienceLevel): RirCalibrationState {
  const prior = BME_SYNTHESIS_PARAMS.INITIAL_RIR_BIAS[experience];
  return {
    biasMeanReps: prior.mean,
    biasVariance: prior.variance,
    calibrationCount: 0,
  };
}

/**
 * Conjugate Normal-Normal Bayesian update for user's systematic RIR underprediction bias.
 * Called when an objective anchor occurs (e.g., velocity-tracked set or true AMRAP/failure set).
 */
export function updateRirCalibration(
  state: RirCalibrationState,
  observedBiasReps: number,
  observationVariance = 1.5,
): RirCalibrationState {
  const clampedObs = clamp(observedBiasReps, -2.0, 6.0);
  const priorPrec = 1 / Math.max(state.biasVariance, 0.05);
  const obsPrec = 1 / Math.max(observationVariance, 0.25);
  const postVariance = 1 / (priorPrec + obsPrec);
  const postMean = (priorPrec * state.biasMeanReps + obsPrec * clampedObs) * postVariance;

  return {
    biasMeanReps: Number(clamp(postMean, -1.5, 5.0).toFixed(3)),
    biasVariance: Number(Math.max(postVariance, 0.12).toFixed(4)),
    calibrationCount: state.calibrationCount + 1,
  };
}

/**
 * Blended Epley/Brzycki estimated 1RM from load and total possible reps (reps + calibrated RIR).
 */
export function estimate1RM(loadKg: number, totalPossibleReps: number): number {
  if (loadKg <= 0) return 0;
  const r = clamp(totalPossibleReps, 1, 30);
  if (r <= 1.05) return loadKg;
  const epley = loadKg * (1 + r / 30);
  if (r <= 10) {
    const brzycki = loadKg * (36 / (37 - r));
    return 0.5 * epley + 0.5 * brzycki;
  }
  return epley;
}

/**
 * Inverse of estimate1RM: solve for working load given target 1RM and total possible reps.
 */
export function loadForTargetReps(e1rmKg: number, totalPossibleReps: number): number {
  const r = clamp(totalPossibleReps, 1, 30);
  if (r <= 1.05) return e1rmKg;
  const unitFactor = estimate1RM(1, r);
  return e1rmKg / unitFactor;
}

/**
 * Inverse of estimate1RM: solve for predicted max reps at a given load and 1RM.
 */
export function predictedMaxRepsForLoad(e1rmKg: number, loadKg: number): number {
  if (loadKg <= 0 || e1rmKg <= loadKg) return 1;
  // Binary search smoothly over [1, 30] since estimate1RM is strictly monotonic in reps
  let lo = 1;
  let hi = 30;
  for (let i = 0; i < 20; i++) {
    const mid = 0.5 * (lo + hi);
    if (estimate1RM(loadKg, mid) < e1rmKg) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return 0.5 * (lo + hi);
}

/**
 * Estimate intra-set Velocity Loss (%) from completed reps and calibrated RIR.
 * Benchmarked against Jukic et al. (2023): ~50% of max reps -> ~20% VL; 100% -> ~45% VL.
 * If Phase 2 camera/VBT measuredVelocityLoss (0..1) is present, use it directly.
 */
export function estimateVelocityLossPct(
  reps: number,
  calibratedRir: number,
  measuredVelocityLoss?: number,
): number {
  if (measuredVelocityLoss !== undefined && measuredVelocityLoss >= 0) {
    return Number(clamp(measuredVelocityLoss * 100, 0, 75).toFixed(1));
  }
  const maxReps = Math.max(reps + calibratedRir, reps);
  if (maxReps <= 0) return 0;
  const effortFraction = clamp(reps / maxReps, 0, 1);
  // 0.5^1.15 * 45 ~= 20.3% VL; 1.0^1.15 * 45 = 45% VL
  const vlPct = 45 * Math.pow(effortFraction, 1.15);
  return Number(vlPct.toFixed(1));
}

/**
 * Infer approximate RIR from an objective measured velocity loss (for Bayesian calibration).
 */
export function inferRirFromVelocityLoss(reps: number, measuredVelocityLoss: number): number {
  const vlPct = clamp(measuredVelocityLoss * 100, 2, 55);
  const effortFraction = clamp(Math.pow(vlPct / 45, 1 / 1.15), 0.1, 1.0);
  const estMaxReps = reps / effortFraction;
  return Math.max(0, estMaxReps - reps);
}

export function getTargetBandForGoal(
  goal: TrainingGoal,
  readiness: ReadinessOutput,
): {
  targetRir: number;
  targetVlRangePct: [number, number];
  defaultRepTarget: number;
} {
  if (goal === 'hypertrophy') {
    return {
      targetRir: Number(clamp(2.0 + readiness.targetRirShift, 1.0, 4.0).toFixed(1)),
      targetVlRangePct: [
        JOURNAL_CONSTANTS.VL_HYPERTROPHY_SWEET_SPOT_PCT[0],
        JOURNAL_CONSTANTS.VL_HYPERTROPHY_SWEET_SPOT_PCT[1],
      ],
      defaultRepTarget: 8,
    };
  }
  if (goal === 'strength') {
    return {
      targetRir: Number(clamp(3.0 + readiness.targetRirShift, 2.0, 5.0).toFixed(1)),
      targetVlRangePct: [
        JOURNAL_CONSTANTS.VL_STRENGTH_SWEET_SPOT_PCT[0],
        JOURNAL_CONSTANTS.VL_STRENGTH_SWEET_SPOT_PCT[1],
      ],
      defaultRepTarget: 5,
    };
  }
  return {
    targetRir: Number(clamp(4.5 + readiness.targetRirShift, 3.5, 6.0).toFixed(1)),
    targetVlRangePct: [
      JOURNAL_CONSTANTS.VL_POWER_SWEET_SPOT_PCT[0],
      JOURNAL_CONSTANTS.VL_POWER_SWEET_SPOT_PCT[1],
    ],
    defaultRepTarget: 3,
  };
}

export function evaluateSet(
  input: LoggedSetInput,
  calibration: RirCalibrationState,
  referenceE1rmKg?: number,
  referenceRawE1rmKg?: number,
  exercise?: ExerciseDefinition,
  bodyMassKg = 75,
): { evaluated: EvaluatedSet; updatedCalibration: RirCalibrationState } {
  const effectiveLoadKg = computeEffectiveLoadKg(input.loadKg, exercise, bodyMassKg);
  const reportedRir =
    input.rir !== undefined
      ? clamp(input.rir, 0, 10)
      : input.rpe !== undefined
        ? clamp(10 - input.rpe, 0, 10)
        : 2;

  let updatedCalibration = calibration;
  let calibratedRir: number;

  if (input.reachedMomentaryFailure) {
    // True momentary failure anchor: actual RIR on this set is 0.
    calibratedRir = 0;
    if (reportedRir > 0) {
      // Unexpected failure while believing reps remained -> negative bias observation
      updatedCalibration = updateRirCalibration(calibration, -reportedRir, 0.8);
    } else if (referenceRawE1rmKg !== undefined && referenceRawE1rmKg > 0) {
      // Compare actual failure reps against reps predicted from user's prior raw (uncalibrated) e1RM
      const rawPredictedMaxReps = predictedMaxRepsForLoad(referenceRawE1rmKg, effectiveLoadKg);
      const observedBias = input.reps - rawPredictedMaxReps;
      updatedCalibration = updateRirCalibration(calibration, observedBias, 1.0);
    }
  } else if (input.measuredVelocityLoss !== undefined) {
    // Objective VBT / camera anchor: infer actual RIR from velocity loss
    const vbtRir = inferRirFromVelocityLoss(input.reps, input.measuredVelocityLoss);
    calibratedRir = Number(vbtRir.toFixed(2));
    const observedBias = vbtRir - reportedRir;
    updatedCalibration = updateRirCalibration(calibration, observedBias, 1.0);
  } else {
    // Apply Bayesian bias correction (Steele et al. 2017: trainees tend to underpredict RIR).
    // Taper bias smoothly when user reports very low RIR (<= 0.5) so we don't wildly override near-failure sets.
    const lowRirDampener = reportedRir < 1 ? 0.5 + 0.5 * reportedRir : 1.0;
    calibratedRir = Number(
      clamp(reportedRir + calibration.biasMeanReps * lowRirDampener, 0, 12).toFixed(2),
    );
  }

  const estimated1RM = Number(estimate1RM(effectiveLoadKg, input.reps + calibratedRir).toFixed(2));
  const baseline1RM = Math.max(referenceE1rmKg ?? estimated1RM, estimated1RM, 1);
  const intensityPct1RM = Number(clamp(effectiveLoadKg / baseline1RM, 0, 1.15).toFixed(3));

  const estimatedVelocityLossPct = estimateVelocityLossPct(
    input.reps,
    calibratedRir,
    input.measuredVelocityLoss,
  );

  // Non-linear hypertrophy stimulus curve (Refalo et al. 2023; Hickmott et al. 2022):
  // Rises rapidly up to ~20-25% VL (~1-3 RIR), then plateaus with steepening fatigue cost.
  const effectiveStimulusScore = Number(
    clamp(1 - Math.exp(-estimatedVelocityLossPct / 12.5), 0, 1.05).toFixed(3),
  );

  // Acute neuromuscular fatigue grows super-linearly past 25% VL (Jukic et al. 2023)
  const vlRatio = estimatedVelocityLossPct / 25;
  const fatigueCost = Number((Math.pow(vlRatio, 1.65) * (0.7 + 0.3 * intensityPct1RM)).toFixed(3));

  return {
    evaluated: {
      input,
      effectiveLoadKg,
      reportedRir,
      calibratedRir,
      estimated1RM,
      intensityPct1RM,
      estimatedVelocityLossPct,
      effectiveStimulusScore,
      fatigueCost,
    },
    updatedCalibration,
  };
}

export function recommendNextSet(
  sessionHistory: EvaluatedSet[],
  goal: TrainingGoal,
  readiness: ReadinessOutput,
  loadIncrementKg = 2.5,
  targetRepsOverride?: number,
  exercise?: ExerciseDefinition,
): NextSetRecommendation {
  const last = sessionHistory[sessionHistory.length - 1];
  const first = sessionHistory[0];
  const { targetRir, targetVlRangePct, defaultRepTarget } = getTargetBandForGoal(goal, readiness);

  if (!last || !first) {
    return {
      action: 'hold',
      recommendedLoadKg: 0,
      recommendedReps: targetRepsOverride ?? defaultRepTarget,
      targetRir,
      targetVelocityLossRangePct: targetVlRangePct,
      intraSessionFatiguePct: 0,
      cue: 'Log your first working set to calibrate load and fatigue.',
      rationale: 'No working sets recorded yet in this session.',
    };
  }

  // Intra-session neuromuscular fatigue drop (first working set e1RM vs latest set e1RM)
  const peakE1rm = Math.max(...sessionHistory.map((s) => s.estimated1RM));
  const intraSessionFatiguePct = Number(
    clamp(((peakE1rm - last.estimated1RM) / Math.max(peakE1rm, 1)) * 100, 0, 35).toFixed(1),
  );

  const cumulativeEffectiveSets = sessionHistory.reduce(
    (sum, s) => sum + s.effectiveStimulusScore,
    0,
  );

  // Adjust rep target slightly downward if endurance readiness is suppressed (Craven et al. 2022)
  const baseReps = targetRepsOverride ?? last.input.reps;
  const adjustedReps = Math.max(
    1,
    Math.round(baseReps * (0.5 + 0.5 * readiness.enduranceMultiplier)),
  );

  // Stop criteria: excessive intra-session neuromuscular drop or goal-specific fatigue cap
  const fatigueStopThreshold = goal === 'power' ? 6.0 : goal === 'strength' ? 8.5 : 11.5;
  if (
    sessionHistory.length >= 2 &&
    (intraSessionFatiguePct >= fatigueStopThreshold ||
      (goal === 'hypertrophy' && cumulativeEffectiveSets >= 4.2 && last.estimatedVelocityLossPct > 32))
  ) {
    return {
      action: 'stop_exercise',
      recommendedLoadKg: last.input.loadKg,
      recommendedReps: adjustedReps,
      targetRir,
      targetVelocityLossRangePct: targetVlRangePct,
      intraSessionFatiguePct,
      cue: `Stop here — ${intraSessionFatiguePct}% neuromuscular drop (${cumulativeEffectiveSets.toFixed(1)} effective sets hit).`,
      rationale:
        'Further sets will accumulate disproportionate recovery debt (>48h) with minimal added hypertrophy/strength gain (Jukic et al., 2023).',
    };
  }

  const rirError = last.calibratedRir - targetRir; // positive = set was too easy; negative = too close to failure

  // Home / Bodyweight progression branch (no external plates added -> progress via reps, tempo, or leverage)
  const isPureBodyweight =
    exercise?.bodyweightLoadFraction !== undefined && last.input.loadKg === 0;

  if (isPureBodyweight) {
    if (rirError >= 1.2) {
      if (last.input.reps >= 16) {
        const nextStep =
          exercise.progressionNext ?? 'harder leverage variation or slow 3 s eccentric pause';
        return {
          action: 'progress_leverage',
          recommendedLoadKg: 0,
          recommendedReps: 10,
          targetRir,
          targetVelocityLossRangePct: targetVlRangePct,
          intraSessionFatiguePct,
          cue: `Rep ceiling hit (~${last.calibratedRir} RIR) — step up leverage: ${nextStep}.`,
          rationale:
            'High-rep bodyweight sets far from failure provide low mechanical tension; increasing leverage or tempo restores hypertrophy and tendon stimulus without machines.',
        };
      }
      const nextReps = last.input.reps + Math.min(3, Math.round(rirError));
      return {
        action: 'increase_load',
        recommendedLoadKg: 0,
        recommendedReps: nextReps,
        targetRir,
        targetVelocityLossRangePct: targetVlRangePct,
        intraSessionFatiguePct,
        cue: `+${nextReps - last.input.reps} reps -> BW x ${nextReps} (target ~${targetRir} RIR, or slow to 3 s eccentric).`,
        rationale: `Calibrated effort was ~${last.calibratedRir} RIR (~${last.estimatedVelocityLossPct}% VL), below your ${goal} sweet spot.`,
      };
    }
    if (rirError <= -1.0 || last.estimatedVelocityLossPct > targetVlRangePct[1] + 5) {
      const trimmedReps = Math.max(1, adjustedReps - 2);
      return {
        action: 'decrease_load',
        recommendedLoadKg: 0,
        recommendedReps: trimmedReps,
        targetRir,
        targetVelocityLossRangePct: targetVlRangePct,
        intraSessionFatiguePct,
        cue: `Trim to BW x ${trimmedReps} to stay inside ${targetVlRangePct[0]}-${targetVlRangePct[1]}% VL.`,
        rationale: `Last set hit ~${last.estimatedVelocityLossPct}% VL (~${last.calibratedRir} RIR), overshooting your ${goal} fatigue threshold.`,
      };
    }
    return {
      action: 'hold',
      recommendedLoadKg: 0,
      recommendedReps: adjustedReps,
      targetRir,
      targetVelocityLossRangePct: targetVlRangePct,
      intraSessionFatiguePct,
      cue: `Hold BW x ${adjustedReps} (target ~${targetRir} RIR).`,
      rationale: `Right inside the ${goal} target zone (~${last.estimatedVelocityLossPct}% VL, ${intraSessionFatiguePct}% session fatigue).`,
    };
  }

  // Compute ideal load for next set based on latest e1RM, readiness strength multiplier, and target RIR
  const effectiveDailyE1rm = last.estimated1RM * Math.min(1.0, readiness.strengthMultiplier + 0.02);
  const idealLoad = loadForTargetReps(effectiveDailyE1rm, adjustedReps + targetRir);
  const roundedLoad = Math.max(loadIncrementKg, roundToIncrement(idealLoad, loadIncrementKg));
  const loadDiff = roundedLoad - last.input.loadKg;

  if (rirError >= 1.2 && loadDiff >= loadIncrementKg) {
    return {
      action: 'increase_load',
      recommendedLoadKg: roundedLoad,
      recommendedReps: adjustedReps,
      targetRir,
      targetVelocityLossRangePct: targetVlRangePct,
      intraSessionFatiguePct,
      cue: `+${loadDiff.toFixed(1)} kg -> ${roundedLoad} kg x ${adjustedReps} (target ~${targetRir} RIR).`,
      rationale: `Calibrated effort was ~${last.calibratedRir} RIR (~${last.estimatedVelocityLossPct}% VL), below your ${goal} sweet spot (${targetVlRangePct[0]}-${targetVlRangePct[1]}% VL).`,
    };
  }

  if (
    (rirError <= -1.0 || last.estimatedVelocityLossPct > targetVlRangePct[1] + 5) &&
    roundedLoad < last.input.loadKg
  ) {
    return {
      action: 'decrease_load',
      recommendedLoadKg: roundedLoad,
      recommendedReps: adjustedReps,
      targetRir,
      targetVelocityLossRangePct: targetVlRangePct,
      intraSessionFatiguePct,
      cue: `Drop ${Math.abs(loadDiff).toFixed(1)} kg -> ${roundedLoad} kg x ${adjustedReps} to stay inside ${targetVlRangePct[0]}-${targetVlRangePct[1]}% VL.`,
      rationale: `Last set hit ~${last.estimatedVelocityLossPct}% VL (~${last.calibratedRir} RIR), overshooting the ${goal} fatigue threshold.`,
    };
  }

  return {
    action: 'hold',
    recommendedLoadKg: last.input.loadKg,
    recommendedReps: adjustedReps,
    targetRir,
    targetVelocityLossRangePct: targetVlRangePct,
    intraSessionFatiguePct,
    cue: `Hold ${last.input.loadKg} kg x ${adjustedReps} (target ~${targetRir} RIR).`,
    rationale: `Right inside the ${goal} target zone (~${last.estimatedVelocityLossPct}% VL, ${intraSessionFatiguePct}% session fatigue).`,
  };
}
