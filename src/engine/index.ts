/**
 * Unified Coupled GymBro Biomedical Engineering Engine
 *
 * Orchestrates the Core Product Promise (Pillar 0) backed by 4 peer-reviewed BME pillars:
 * - Pillar 0: Body-Goal Translator, Anthropometry-Adjusted Movement Impact & Consistency Rescue Engine
 * - Pillar 1: Calibrated RIR/RPE, e1RM, velocity-loss mapping & next-set autoregulation
 * - Pillar 2: Dual-timescale Muscle-Tendon Imbalance & Cumulative Joint Load Tracker
 * - Pillar 3: 2D Rigid-Body Anthropometric Lever Surrogate & Variation Recommender
 * - Pillar 4: Passive Smartwatch Sleep + Wake-Time + HRV Readiness Modulator
 */

import { EXERCISE_DB, resolveExercise } from './exercises.ts';
import { parseNotepadLine } from './notepad_parser.ts';
import {
  advanceConsistencyWeek,
  createInitialConsistencyState,
  evaluateMovementImpact,
  recordSetGoalProgress,
} from './pillar0_goals_consistency.ts';
import {
  computeEffectiveLoadKg,
  createInitialRirCalibration,
  estimate1RM,
  evaluateSet,
  recommendNextSet,
} from './pillar1_autoregulation.ts';
import {
  ALL_TISSUE_SITES,
  accumulateSetTissueLoad,
  advanceTissueDay,
  createInitialTissues,
} from './pillar2_tendon.ts';
import { analyzeAnthropometry } from './pillar3_anthropometry.ts';
import { evaluateReadiness } from './pillar4_readiness.ts';
import type {
  BodyGoal,
  ConsistencyState,
  EngineState,
  EvaluatedSet,
  LoggedSetInput,
  MovementGoalImpact,
  NextSetRecommendation,
  ReadinessInput,
  ReadinessOutput,
  TissueSiteState,
  UserProfile,
} from './types.ts';

export * from './types.ts';
export * from './constants.ts';
export * from './exercises.ts';
export * from './notepad_parser.ts';
export * from './pillar0_goals_consistency.ts';
export * from './pillar1_autoregulation.ts';
export * from './pillar2_tendon.ts';
export * from './pillar3_anthropometry.ts';
export * from './pillar4_readiness.ts';

export interface LogSetResult {
  exerciseName: string;
  evaluatedSet: EvaluatedSet;
  nextSet: NextSetRecommendation;
  movementImpact: MovementGoalImpact;
  consistency: ConsistencyState;
  activeAlerts: TissueSiteState[];
  readiness: ReadinessOutput;
}

const DEFAULT_READINESS_INPUT: ReadinessInput = {
  sleepHours: 7.5,
  hoursAwake: 6,
  sessionTimeOfDay: 'AM',
  sleepLossPattern: 'normal',
};

function defaultBodyGoalFor(profile: UserProfile): BodyGoal {
  if (profile.bodyGoal) return profile.bodyGoal;
  return profile.goal === 'strength' || profile.goal === 'power'
    ? 'athletic_strength'
    : 'balanced_hypertrophy';
}

export class GymBroEngine {
  private state: EngineState;
  private lastExerciseId?: string;
  private timeAvailableMinutes?: number;
  /** Tracks recent uncalibrated (raw reported RIR) e1RM per exercise to calibrate AMRAP sets */
  private rawExerciseE1rm: Record<string, number> = {};

  constructor(profile: UserProfile, initialReadiness: ReadinessInput = DEFAULT_READINESS_INPUT) {
    const anthropometryProfile = analyzeAnthropometry(profile.anthropometry);
    const activeReadiness = evaluateReadiness(initialReadiness);
    const bodyGoal = defaultBodyGoalFor(profile);
    const targetDaysPerWeek = profile.targetDaysPerWeek ?? 3;
    const equipment = profile.equipment ?? 'full_gym';

    this.state = {
      profile: { ...profile, bodyGoal, targetDaysPerWeek, equipment },
      anthropometryProfile,
      rirCalibration: createInitialRirCalibration(profile.experience),
      exerciseE1rm: {},
      tissues: createInitialTissues(),
      consistency: createInitialConsistencyState(
        bodyGoal,
        targetDaysPerWeek,
        activeReadiness,
        equipment,
      ),
      currentDay: 0,
      activeReadiness,
      sessionSets: {},
    };
  }

  getState(): EngineState {
    return this.state;
  }

  /**
   * Begin a new training/rest day: rolls over Pillar 2 tissue EMAs and Pillar 0 weekly consistency,
   * resets intra-session buffers, and updates Pillar 4 readiness (optionally triggering 20-min Rescue Mode).
   */
  startDay(
    dayIndex: number,
    readinessInput: ReadinessInput,
    timeAvailableMinutes?: number,
  ): ReadinessOutput {
    const prevDay = this.state.currentDay;
    const deltaDays = Math.max(0, dayIndex - prevDay);
    const equipment = this.state.profile.equipment ?? 'full_gym';
    this.state.activeReadiness = evaluateReadiness(readinessInput);
    this.timeAvailableMinutes = timeAvailableMinutes;

    if (deltaDays > 0) {
      this.state.tissues = advanceTissueDay(this.state.tissues, deltaDays, equipment);
      this.state.consistency = advanceConsistencyWeek(
        this.state.consistency,
        prevDay,
        dayIndex,
        this.state.activeReadiness,
        timeAvailableMinutes,
        equipment,
      );
      this.state.currentDay = dayIndex;
      this.state.sessionSets = {};
      this.lastExerciseId = undefined;
    } else {
      this.state.consistency = advanceConsistencyWeek(
        this.state.consistency,
        prevDay,
        prevDay,
        this.state.activeReadiness,
        timeAvailableMinutes,
        equipment,
      );
    }

    return this.state.activeReadiness;
  }

  /**
   * Explicitly commit today's session loads into the tissue EMA state (useful at end of day).
   */
  endDay(): Record<string, TissueSiteState> {
    const prevDay = this.state.currentDay;
    const nextDay = prevDay + 1;
    const equipment = this.state.profile.equipment ?? 'full_gym';
    this.state.tissues = advanceTissueDay(this.state.tissues, 1, equipment);
    this.state.consistency = advanceConsistencyWeek(
      this.state.consistency,
      prevDay,
      nextDay,
      this.state.activeReadiness,
      undefined,
      equipment,
    );
    this.state.currentDay = nextDay;
    this.state.sessionSets = {};
    this.lastExerciseId = undefined;
    return this.state.tissues;
  }

  /**
   * Log a set using structured fields — updates Pillar 0, Pillar 1, Pillar 2 (modulated by Pillar 3),
   * and generates real-time next-set + movement-impact + consistency feedback.
   */
  logSet(input: LoggedSetInput): LogSetResult {
    const exercise = EXERCISE_DB[input.exerciseId] ?? resolveExercise(input.exerciseId);
    if (!exercise) {
      throw new Error(`Unknown exerciseId: ${input.exerciseId}`);
    }

    const equipment = this.state.profile.equipment ?? 'full_gym';
    const bodyMassKg = this.state.profile.anthropometry.bodyMassKg;

    if (input.dayIndex !== undefined && input.dayIndex > this.state.currentDay) {
      const prevDay = this.state.currentDay;
      this.state.tissues = advanceTissueDay(this.state.tissues, input.dayIndex - prevDay, equipment);
      this.state.consistency = advanceConsistencyWeek(
        this.state.consistency,
        prevDay,
        input.dayIndex,
        this.state.activeReadiness,
        this.timeAvailableMinutes,
        equipment,
      );
      this.state.currentDay = input.dayIndex;
      this.state.sessionSets = {};
    }

    const refE1rm = this.state.exerciseE1rm[exercise.id];
    const refRawE1rm = this.rawExerciseE1rm[exercise.id];
    const { evaluated, updatedCalibration } = evaluateSet(
      { ...input, exerciseId: exercise.id },
      this.state.rirCalibration,
      refE1rm,
      refRawE1rm,
      exercise,
      bodyMassKg,
    );
    this.state.rirCalibration = updatedCalibration;

    if (!input.reachedMomentaryFailure && input.measuredVelocityLoss === undefined) {
      const effLoad = computeEffectiveLoadKg(input.loadKg, exercise, bodyMassKg);
      const rawE1rm = estimate1RM(effLoad, input.reps + evaluated.reportedRir);
      this.rawExerciseE1rm[exercise.id] = Number(rawE1rm.toFixed(2));
    }

    const prevE1rm = refE1rm ?? evaluated.estimated1RM;
    const nextE1rm =
      evaluated.estimated1RM >= prevE1rm
        ? 0.65 * evaluated.estimated1RM + 0.35 * prevE1rm
        : 0.15 * evaluated.estimated1RM + 0.85 * prevE1rm;
    this.state.exerciseE1rm[exercise.id] = Number(nextE1rm.toFixed(2));

    const history = this.state.sessionSets[exercise.id] ?? [];
    history.push(evaluated);
    this.state.sessionSets[exercise.id] = history;
    this.lastExerciseId = exercise.id;

    // Pillar 0: Evaluate movement-to-body-goal impact (adjusted for user's bone levers & equipment) & update weekly progress
    const bodyGoal = this.state.consistency.bodyGoal;
    const movementImpact = evaluateMovementImpact(
      exercise,
      bodyGoal,
      this.state.anthropometryProfile,
      equipment,
    );
    this.state.consistency = recordSetGoalProgress(
      this.state.consistency,
      this.state.currentDay,
      evaluated.effectiveStimulusScore,
      movementImpact.adjustedMuscleWeights,
      this.state.activeReadiness,
      this.timeAvailableMinutes,
      equipment,
    );

    // Pillar 2 + Pillar 3: accumulate tissue mechanical load & tendon stimulus
    this.state.tissues = accumulateSetTissueLoad(
      this.state.tissues,
      evaluated,
      exercise,
      this.state.anthropometryProfile,
    );

    const nextSet = recommendNextSet(
      history,
      this.state.profile.goal,
      this.state.activeReadiness,
      this.state.profile.loadIncrementKg ?? 2.5,
      undefined,
      exercise,
    );

    const activeAlerts = ALL_TISSUE_SITES.map((s) => this.state.tissues[s]).filter(
      (t) => t.riskLevel !== 'low',
    );

    return {
      exerciseName: exercise.name,
      evaluatedSet: evaluated,
      nextSet,
      movementImpact,
      consistency: this.state.consistency,
      activeAlerts,
      readiness: this.state.activeReadiness,
    };
  }

  /**
   * Zero-friction notepad interface: parse raw string like "squat 100kg x 6 @8" and run full BME engine.
   */
  logNotepadLine(line: string): LogSetResult {
    const parsed = parseNotepadLine(line, this.lastExerciseId);
    if (!parsed.ok) {
      throw new Error(parsed.error);
    }
    return this.logSet(parsed.set);
  }
}
