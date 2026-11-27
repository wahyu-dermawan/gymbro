/**
 * Pillar 4: Passive Smartwatch Physiology & Readiness Modulator
 *
 * Primary modulator (strong strength-training evidence):
 * - Acute sleep loss (<= 6h): -2.85% maximal strength, -9.85% strength-endurance,
 *   ~ -0.4%/hr awake decay, primarily affecting PM sessions while AM is largely preserved
 *   (Craven et al., 2022, PMC9584849; corroborated by 2025 strength review PMC12263768).
 *
 * Secondary modulator (conservative weighting due to endurance-heavy RCT base):
 * - Morning ln(RMSSD) 7-day rolling z-score, trusted only when recording >= 3 min
 *   (Bourdillon et al., 2017, PMC5554345; Schmitt et al., 2015, PMC4652221;
 *    Granero-Gallegos et al., 2020, PMC7663087).
 */

import { BME_SYNTHESIS_PARAMS, JOURNAL_CONSTANTS } from './constants.ts';
import type { ReadinessInput, ReadinessOutput } from './types.ts';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function evaluateReadiness(input: ReadinessInput): ReadinessOutput {
  const flags: string[] = [];
  const pattern =
    input.sleepLossPattern ??
    (input.sleepHours <= 2
      ? 'deprivation'
      : input.sleepHours <= JOURNAL_CONSTANTS.SLEEP_LOSS_THRESHOLD_HOURS
        ? 'late_restriction'
        : 'normal');

  // 1. Sleep duration & AM/PM modulation (Craven et al., 2022)
  let sleepStrengthDelta = 0;
  let sleepEnduranceDelta = 0;
  let hoursAwakePenalty = 0;

  if (input.sleepHours <= JOURNAL_CONSTANTS.SLEEP_LOSS_THRESHOLD_HOURS) {
    // Scale smoothly around the <= 6h meta-analytic pooled effect (severity = 1.0 at ~3h sleep)
    const deficitHours = Math.max(0, JOURNAL_CONSTANTS.SLEEP_LOSS_THRESHOLD_HOURS - input.sleepHours);
    const severity = clamp(0.45 + deficitHours / 5.0, 0.45, 1.3);

    // Craven et al. 2022: early restriction (delayed bedtime) has smaller/inconsistent effects
    // compared to late restriction (early waking) or total deprivation.
    const patternFactor = pattern === 'early_restriction' ? 0.5 : 1.0;

    // Craven et al. 2022: PM workouts suffer consistently; AM workouts are largely preserved.
    const timeOfDayFactor = input.sessionTimeOfDay === 'AM' ? 0.25 : 1.0;

    sleepStrengthDelta =
      JOURNAL_CONSTANTS.SLEEP_LOSS_STRENGTH_DELTA * severity * patternFactor * timeOfDayFactor;
    sleepEnduranceDelta =
      JOURNAL_CONSTANTS.SLEEP_LOSS_ENDURANCE_DELTA * severity * patternFactor * timeOfDayFactor;

    // ~0.4% decrease per hour awake prior to training under late restriction or deprivation
    if (pattern === 'late_restriction' || pattern === 'deprivation') {
      const excessAwakeHours = Math.max(0, input.hoursAwake - 2);
      // Cap total awake penalty so extreme inputs remain physiologically bounded
      hoursAwakePenalty = clamp(
        JOURNAL_CONSTANTS.SLEEP_LOSS_PER_HOUR_AWAKE_DELTA * excessAwakeHours * timeOfDayFactor,
        -0.08,
        0,
      );
    }

    if (input.sessionTimeOfDay === 'PM') {
      flags.push(
        `Acute sleep loss (${input.sleepHours.toFixed(1)}h) + PM training (${input.hoursAwake.toFixed(0)}h awake): expect reduced rep-endurance & higher RPE.`,
      );
    } else {
      flags.push(
        `Acute sleep loss (${input.sleepHours.toFixed(1)}h), but AM session largely buffers performance drop.`,
      );
    }
  }

  // 2. Secondary HRV trend modifier (7-day rolling lnRMSSD z-score)
  let hrvZScore: number | null = null;
  let hrvTrusted = false;
  let hrvModifier = 0;

  if (
    input.morningRmssdMs !== undefined &&
    input.morningRmssdMs > 0 &&
    input.baselineLnRmssdMean !== undefined
  ) {
    const windowOk =
      input.rmssdWindowMinutes === undefined ||
      input.rmssdWindowMinutes >= JOURNAL_CONSTANTS.HRV_MIN_RMSSD_WINDOW_MINUTES;

    const sd = Math.max(input.baselineLnRmssdSd ?? 0.12, 0.05);
    hrvZScore = (Math.log(input.morningRmssdMs) - input.baselineLnRmssdMean) / sd;
    hrvTrusted = windowOk;

    if (!windowOk) {
      flags.push(
        `HRV window (${input.rmssdWindowMinutes} min) < 3 min minimum for reliable RMSSD; down-weighted.`,
      );
    }

    const trustWeight = windowOk ? 1.0 : 0.35;
    if (hrvZScore <= -1.5) {
      hrvModifier = -0.035 * trustWeight;
      flags.push(
        `Morning ln(RMSSD) suppressed (z = ${hrvZScore.toFixed(2)}): secondary autonomic fatigue signal.`,
      );
    } else if (hrvZScore <= -0.75) {
      hrvModifier = -0.015 * trustWeight;
    } else if (hrvZScore >= 0.75) {
      hrvModifier = 0.015 * trustWeight;
    }
    hrvModifier = clamp(
      hrvModifier,
      BME_SYNTHESIS_PARAMS.HRV_MODIFIER_BOUNDS[0],
      BME_SYNTHESIS_PARAMS.HRV_MODIFIER_BOUNDS[1],
    );
  }

  // Optional resting HR elevation check (small conservative nudge if > +5 bpm)
  let rhrPenalty = 0;
  if (input.restingHrDeltaBpm !== undefined && input.restingHrDeltaBpm >= 5) {
    rhrPenalty = clamp(-0.004 * (input.restingHrDeltaBpm - 3), -0.03, 0);
    flags.push(`Resting HR elevated (+${input.restingHrDeltaBpm.toFixed(0)} bpm vs baseline).`);
  }

  const strengthMultiplier = clamp(
    1 + sleepStrengthDelta + hoursAwakePenalty * 0.45 + hrvModifier + rhrPenalty,
    BME_SYNTHESIS_PARAMS.STRENGTH_MULT_BOUNDS[0],
    BME_SYNTHESIS_PARAMS.STRENGTH_MULT_BOUNDS[1],
  );

  const enduranceMultiplier = clamp(
    1 + sleepEnduranceDelta + hoursAwakePenalty + hrvModifier * 1.2 + rhrPenalty,
    BME_SYNTHESIS_PARAMS.ENDURANCE_MULT_BOUNDS[0],
    BME_SYNTHESIS_PARAMS.ENDURANCE_MULT_BOUNDS[1],
  );

  // Translate readiness drop into extra RIR buffer (protect CNS & technique on bad days)
  const compositeCapacity = 0.55 * strengthMultiplier + 0.45 * enduranceMultiplier;
  let targetRirShift = 0;
  if (compositeCapacity < 0.90) {
    targetRirShift = 1.5;
  } else if (compositeCapacity < 0.95) {
    targetRirShift = 1.0;
  } else if (compositeCapacity < 0.98) {
    targetRirShift = 0.5;
  }

  const readinessScore = Math.round(clamp((compositeCapacity - 0.78) / (1.03 - 0.78) * 100, 0, 100));

  let summary = 'Normal physiological readiness — execute planned loads and target RIR.';
  if (readinessScore < 65) {
    summary = `Low readiness (${readinessScore}/100): trim working loads ~${Math.round((1 - strengthMultiplier) * 100)}% and keep +${targetRirShift} extra RIR.`;
  } else if (readinessScore < 82) {
    summary = `Moderate readiness (${readinessScore}/100): hold top-set strength but cap high-rep fatigue (+${targetRirShift} RIR buffer).`;
  }

  return {
    strengthMultiplier: Number(strengthMultiplier.toFixed(4)),
    enduranceMultiplier: Number(enduranceMultiplier.toFixed(4)),
    targetRirShift,
    readinessScore,
    components: {
      sleepStrengthDeltaPct: Number((sleepStrengthDelta * 100).toFixed(2)),
      sleepEnduranceDeltaPct: Number((sleepEnduranceDelta * 100).toFixed(2)),
      hoursAwakePenaltyPct: Number((hoursAwakePenalty * 100).toFixed(2)),
      hrvZScore: hrvZScore !== null ? Number(hrvZScore.toFixed(2)) : null,
      hrvTrusted,
      hrvModifier: Number(hrvModifier.toFixed(4)),
    },
    flags,
    summary,
  };
}
