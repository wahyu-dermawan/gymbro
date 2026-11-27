/**
 * Unified Coupled GymBro Biomedical Engineering Engine
 *
 * Orchestrates all 4 peer-reviewed pillars behind a notepad-simple API:
 * - Pillar 1: Calibrated RIR/RPE, e1RM, velocity-loss mapping & next-set autoregulation
 * - Pillar 2: Dual-timescale Muscle-Tendon Imbalance & Cumulative Joint Load Tracker
 * - Pillar 3: 2D Rigid-Body Anthropometric Lever Surrogate & Variation Recommender
 * - Pillar 4: Passive Smartwatch Sleep + Wake-Time + HRV Readiness Modulator
 */

import { EXERCISE_DB, resolveExercise } from './exercises.ts';
import { parseNotepadLine } from './notepad_parser.ts';
import {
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
  EngineState,
  EvaluatedSet,
  LoggedSetInput,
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
export * from './pillar1_autoregulation.ts';
export * from './pillar2_tendon.ts';
export * from './pillar3_anthropometry.ts';
export * from './pillar4_readiness.ts';

export interface LogSetResult {
  exerciseName: string;
  evaluatedSet: EvaluatedSet;
  nextSet: NextSetRecommendation;
  activeAlerts: TissueSiteState[];
  readiness: ReadinessOutput;
}

const DEFAULT_READINESS_INPUT: ReadinessInput = {
  sleepHours: 7.5,
  hoursAwake: 6,
  sessionTimeOfDay: 'AM',
  sleepLossPattern: 'normal',
};

export class GymBroEngine {
  private state: EngineState;
  private lastExerciseId?: string;
  /** Tracks recent uncalibrated (raw reported RIR) e1RM per exercise to calibrate AMRAP sets */
  private rawExerciseE1rm: Record<string, number> = {};

  constructor(profile: UserProfile, initialReadiness: ReadinessInput = DEFAULT_READINESS_INPUT) {
    const anthropometryProfile = analyzeAnthropometry(profile.anthropometry);
    const activeReadiness = evaluateReadiness(initialReadiness);

    this.state = {
      profile,
      anthropometryProfile,
      rirCalibration: createInitialRirCalibration(profile.experience),
      exerciseE1rm: {},
      tissues: createInitialTissues(),
      currentDay: 0,
      activeReadiness,
      sessionSets: {},
    };
  }

  getState(): EngineState {
    return this.state;
  }

  /**
   * Begin a new training/rest day: rolls over Pillar 2 tissue EMAs by `dayIndex - currentDay`,
   * resets intra-session set buffers, and updates Pillar 4 readiness.
   */
  startDay(dayIndex: number, readinessInput: ReadinessInput): ReadinessOutput {
    const deltaDays = Math.max(0, dayIndex - this.state.currentDay);
    if (deltaDays > 0) {
      this.state.tissues = advanceTissueDay(this.state.tissues, deltaDays);
      this.state.currentDay = dayIndex;
      this.state.sessionSets = {};
      this.lastExerciseId = undefined;
    }
    this.state.activeReadiness = evaluateReadiness(readinessInput);
    return this.state.activeReadiness;
  }

  /**
   * Explicitly commit today's session loads into the tissue EMA state (useful at end of day).
   */
  endDay(): Record<string, TissueSiteState> {
    this.state.tissues = advanceTissueDay(this.state.tissues, 1);
    this.state.currentDay += 1;
    this.state.sessionSets = {};
    this.lastExerciseId = undefined;
    return this.state.tissues;
  }

  /**
   * Log a set using structured fields — updates Pillar 1, Pillar 2 (modulated by Pillar 3),
   * and generates a real-time next-set prescription modulated by Pillar 4 readiness.
   */
  logSet(input: LoggedSetInput): LogSetResult {
    const exercise = EXERCISE_DB[input.exerciseId] ?? resolveExercise(input.exerciseId);
    if (!exercise) {
      throw new Error(`Unknown exerciseId: ${input.exerciseId}`);
    }

    // If a newer dayIndex was provided directly on the set, roll over tissue EMAs automatically
    if (input.dayIndex !== undefined && input.dayIndex > this.state.currentDay) {
      this.state.tissues = advanceTissueDay(
        this.state.tissues,
        input.dayIndex - this.state.currentDay,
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
    );
    this.state.rirCalibration = updatedCalibration;

    if (!input.reachedMomentaryFailure && input.measuredVelocityLoss === undefined) {
      const rawE1rm = estimate1RM(input.loadKg, input.reps + evaluated.reportedRir);
      this.rawExerciseE1rm[exercise.id] = Number(rawE1rm.toFixed(2));
    }

    // Update rolling reference e1RM (smoothly tracks upward strength gains, slowly adapts downward)
    const prevE1rm = refE1rm ?? evaluated.estimated1RM;
    const nextE1rm =
      evaluated.estimated1RM >= prevE1rm
        ? 0.65 * evaluated.estimated1RM + 0.35 * prevE1rm
        : 0.15 * evaluated.estimated1RM + 0.85 * prevE1rm;
    this.state.exerciseE1rm[exercise.id] = Number(nextE1rm.toFixed(2));

    // Append to session buffer for intra-session fatigue tracking
    const history = this.state.sessionSets[exercise.id] ?? [];
    history.push(evaluated);
    this.state.sessionSets[exercise.id] = history;
    this.lastExerciseId = exercise.id;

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
    );

    const activeAlerts = ALL_TISSUE_SITES.map((s) => this.state.tissues[s]).filter(
      (t) => t.riskLevel !== 'low',
    );

    return {
      exerciseName: exercise.name,
      evaluatedSet: evaluated,
      nextSet,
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
