/**
 * Core domain types for the GymBro Biomedical Engineering Engine.
 * Designed for zero-friction notepad logging backed by coupled physiological & biomechanical state models.
 */

export type TrainingGoal = 'hypertrophy' | 'strength' | 'power';
export type BodyGoal =
  | 'v_taper_aesthetics'
  | 'balanced_hypertrophy'
  | 'body_recomp'
  | 'glute_lower_focus'
  | 'athletic_strength';

export type MuscleGroup =
  | 'quads'
  | 'glutes'
  | 'hamstrings'
  | 'chest'
  | 'lats_back'
  | 'side_delts'
  | 'arms'
  | 'calves';

export type ExperienceLevel = 'novice' | 'intermediate' | 'advanced';
export type EquipmentProfile = 'full_gym' | 'dumbbells_only' | 'bodyweight_home';
export type TimeOfDay = 'AM' | 'PM';
export type SleepLossPattern =
  | 'normal'
  | 'early_restriction'
  | 'late_restriction'
  | 'deprivation';

export type TissueSite =
  | 'patellar_tendon'
  | 'achilles_tendon'
  | 'lumbar_l4_s1'
  | 'rotator_cuff'
  | 'elbow_epicondyle';

export type SquatStance = 'narrow' | 'medium' | 'wide';
export type SquatBarPlacement = 'high_bar' | 'low_bar' | 'safety_bar';
export type DeadliftStyle = 'conventional' | 'sumo' | 'trap_bar';

export interface AnthropometryInput {
  heightCm: number;
  bodyMassKg: number;
  /** Greater trochanter to acromion/C7 length (cm) */
  torsoCm: number;
  /** Greater trochanter to lateral femoral epicondyle length (cm) */
  femurCm: number;
  /** Lateral knee joint line to lateral malleolus length (cm) */
  tibiaCm: number;
  /** Fingertip-to-fingertip span (cm); defaults to heightCm if omitted */
  armSpanCm?: number;
  /** Weight-bearing ankle dorsiflexion (degrees, knee-to-wall); defaults to 38 deg */
  ankleDorsiflexionDeg?: number;
}

export interface UserProfile {
  id: string;
  goal: TrainingGoal;
  /** Concrete physique / performance goal driving weekly muscle budgets & movement scoring */
  bodyGoal?: BodyGoal;
  /** Available training equipment (defaults to 'full_gym') */
  equipment?: EquipmentProfile;
  /** Target training days per week for consistency tracking (defaults to 3) */
  targetDaysPerWeek?: number;
  experience: ExperienceLevel;
  anthropometry: AnthropometryInput;
  /** Preferred weight plate increment in kg (e.g. 2.5 or 1.25) */
  loadIncrementKg?: number;
}

export interface ReadinessInput {
  /** Total sleep in the last 24h (hours) */
  sleepHours: number;
  /** Hours awake before starting the workout */
  hoursAwake: number;
  sessionTimeOfDay: TimeOfDay;
  sleepLossPattern?: SleepLossPattern;
  /** Optional morning supine/seated RMSSD (ms) from smartwatch */
  morningRmssdMs?: number;
  /** Recording duration of HRV window in minutes (Bourdillon et al. 2017: >= 3 min for RMSSD) */
  rmssdWindowMinutes?: number;
  /** 7-day rolling baseline mean of ln(RMSSD) */
  baselineLnRmssdMean?: number;
  /** 7-day rolling baseline SD of ln(RMSSD) */
  baselineLnRmssdSd?: number;
  /** Resting heart rate change vs 7-day baseline (bpm, positive = elevated) */
  restingHrDeltaBpm?: number;
}

export interface ReadinessOutput {
  /** Multiplier applied to maximal strength / load target (e.g. 0.96 = -4%) */
  strengthMultiplier: number;
  /** Multiplier applied to rep-endurance / session volume capacity (e.g. 0.88 = -12%) */
  enduranceMultiplier: number;
  /** Recommended shift in target RIR (positive = leave more reps in reserve) */
  targetRirShift: number;
  /** 0-100 intuitive readiness summary */
  readinessScore: number;
  /** Breakdown for transparency & BME auditability */
  components: {
    sleepStrengthDeltaPct: number;
    sleepEnduranceDeltaPct: number;
    hoursAwakePenaltyPct: number;
    hrvZScore: number | null;
    hrvTrusted: boolean;
    hrvModifier: number;
  };
  flags: string[];
  summary: string;
}

export interface AnthropometryProfile {
  ratios: {
    trunkToThigh: number;
    thighToShank: number;
    apeIndex: number;
  };
  squat: {
    recommendedStance: SquatStance;
    recommendedBarPlacement: SquatBarPlacement;
    estimatedTrunkLeanDeg: number;
    requiredAnkleDorsiflexionDeg: number;
    ankleMobilityLimited: boolean;
    hipToKneeMomentRatio: number;
    /** Multipliers normalized to ~1.0 for an average-proportion lifter */
    kneeLoadFactor: number;
    hipLoadFactor: number;
    lumbarLoadFactor: number;
    rationale: string[];
  };
  deadlift: {
    recommendedStyle: DeadliftStyle;
    conventionalLumbarLeverFactor: number;
    sumoLumbarLeverFactor: number;
    rationale: string[];
  };
}

export interface ExerciseDefinition {
  id: string;
  name: string;
  aliases: string[];
  pattern: 'squat' | 'hinge' | 'horizontal_push' | 'vertical_push' | 'pull' | 'isolation';
  /** Minimum equipment tier required to perform this exercise */
  equipmentRequired: EquipmentProfile;
  /** For bodyweight/calisthenics lifts: fraction of bodyMassKg moved (e.g. 0.64 push-up, 1.0 pull-up) */
  bodyweightLoadFraction?: number;
  /** True for single-limb movements (high per-limb tension without heavy barbells) */
  isUnilateral?: boolean;
  /** Next biomechanical leverage progression when bodyweight reps exceed ceiling */
  progressionNext?: string;
  /** Relative mechanical stress distribution across tracked tissue sites (0..1) */
  tissueWeights: Partial<Record<TissueSite, number>>;
  /** Base regional muscle stimulus weights (0..1) before anthropometric lever adjustment */
  muscleWeights: Partial<Record<MuscleGroup, number>>;
  /** Systemic/axial fatigue cost per set (1 = low/isolation, 3 = very high/heavy deadlift) */
  systemicFatigueFactor: number;
  /** Whether squat or hinge anthropometric lever multipliers modulate this exercise */
  anthropometrySensitivity: 'squat' | 'hinge' | 'none';
  /** Default concentric+eccentric time under high tension per rep (seconds) */
  defaultTensionSecondsPerRep: number;
  /** True for explosive/ballistic lifts (lower tendon mechanotransduction per Mersmann et al. 2017) */
  isBallistic?: boolean;
}

export interface LoggedSetInput {
  exerciseId: string;
  loadKg: number;
  reps: number;
  /** Subjective RPE (1-10 scale); converted to RIR = 10 - rpe if rir omitted */
  rpe?: number;
  /** Reported Repetitions in Reserve (0-10) */
  rir?: number;
  /** Optional sustained tension duration per rep in seconds (e.g., 3s isometric/slow eccentric) */
  tensionSecondsPerRep?: number;
  /** Optional measured mean concentric velocity loss (0..1, e.g. 0.22 = 22% VL) from Phase 2 camera/VBT */
  measuredVelocityLoss?: number;
  /** Mark true if the user actually went to momentary muscular failure (calibrates RIR bias) */
  reachedMomentaryFailure?: boolean;
  /** Optional rest taken before this set in seconds */
  restSeconds?: number;
  /** Day index (integer day number) for multi-day simulation / persistence */
  dayIndex?: number;
}

export interface RirCalibrationState {
  /** Estimated systematic RIR underprediction bias in reps (positive = user leaves more reps than they think) */
  biasMeanReps: number;
  /** Variance of the bias estimate (shrinks as calibration observations accumulate) */
  biasVariance: number;
  /** Number of calibration anchor sets observed */
  calibrationCount: number;
}

export interface EvaluatedSet {
  input: LoggedSetInput;
  /** Effective biomechanical load in kg (external load + bodyMassKg * bodyweightLoadFraction) */
  effectiveLoadKg: number;
  reportedRir: number;
  calibratedRir: number;
  estimated1RM: number;
  intensityPct1RM: number;
  estimatedVelocityLossPct: number;
  /** Fraction of a full stimulating hypertrophy set (0..1.15) */
  effectiveStimulusScore: number;
  /** Acute neuromuscular fatigue cost (arbitrary units, rises steeply >25% VL) */
  fatigueCost: number;
}

export interface NextSetRecommendation {
  action: 'increase_load' | 'hold' | 'decrease_load' | 'progress_leverage' | 'stop_exercise';
  recommendedLoadKg: number;
  recommendedReps: number;
  targetRir: number;
  targetVelocityLossRangePct: [number, number];
  intraSessionFatiguePct: number;
  /** Single crisp notepad-style cue */
  cue: string;
  rationale: string;
}

export interface TissueSiteState {
  site: TissueSite;
  /** Fast EMA (~24d) tracking muscle force demand / strength progression on this tissue */
  muscleDemandEma: number;
  /** Slow EMA (~84d) tracking chronic tendon-stiffening stimulus (>70% 1RM & sustained strain) */
  tendonAdaptationEma: number;
  /** Short-term 7-day acute mechanical load EMA */
  acuteLoadEma: number;
  /** Medium-term 28-day chronic mechanical load EMA */
  chronicLoadEma: number;
  /** Cumulative load logged today before daily rollover */
  todayMechanicalLoad: number;
  todayTendonStimulus: number;
  todayMuscleDemand: number;
  /** Muscle-to-Tendon Imbalance Index (>1.25 caution, >1.45 high risk) */
  imbalanceIndex: number;
  /** Acute:Chronic Workload Ratio (EWMA) */
  acwr: number;
  riskLevel: 'low' | 'caution' | 'high';
  alert: string | null;
  preventivePrescription: string | null;
}

export interface BodyGoalProfile {
  id: BodyGoal;
  label: string;
  primaryTrainingGoal: TrainingGoal;
  /** Target weekly effective stimulating sets per muscle group */
  weeklyTargetSets: Record<MuscleGroup, number>;
  /** Minimum maintenance sets/wk (Rescue Mode floor to keep muscle & momentum) */
  minEffectiveWeeklySets: number;
  priorityMuscles: MuscleGroup[];
  summary: string;
}

export interface MovementGoalImpact {
  exerciseId: string;
  exerciseName: string;
  bodyGoal: BodyGoal;
  /** Anthropometry-adjusted muscle contribution weights (0..1) */
  adjustedMuscleWeights: Partial<Record<MuscleGroup, number>>;
  /** 0-100 alignment score for this user's body goal AND skeleton */
  goalAlignmentScore: number;
  stimulusToFatigueRatio: number;
  /** Plain-English explanation of how this lift impacts the user's body goal */
  insight: string;
  /** Optional better-aligned alternative for this user's build & goal */
  suggestedAlternative: string | null;
}

export interface MuscleProgress {
  muscle: MuscleGroup;
  completedEffectiveSets: number;
  targetWeeklySets: number;
  remainingSets: number;
  progressPct: number;
  isPriority: boolean;
}

export interface RescueWorkoutPlan {
  triggered: boolean;
  reason: string;
  estimatedMinutes: number;
  recommendedMovements: Array<{
    exerciseId: string;
    exerciseName: string;
    targetMuscle: MuscleGroup;
    sets: number;
    targetRir: number;
  }>;
}

export interface ConsistencyState {
  bodyGoal: BodyGoal;
  targetDaysPerWeek: number;
  /** Distinct day indices logged in the current 7-day rolling week */
  daysLoggedThisWeek: number[];
  /** Effective stimulating sets accumulated per muscle in the current 7-day window */
  weeklyEffectiveSets: Record<MuscleGroup, number>;
  /** Consecutive weeks hitting >= 2 sessions (or Rescue Mode) */
  weeklyStreakCount: number;
  /** Overall priority-muscle completion % (0..100) */
  overallGoalCompletionPct: number;
  muscleProgress: MuscleProgress[];
  rescuePlan: RescueWorkoutPlan;
}

export interface EngineState {
  profile: UserProfile;
  anthropometryProfile: AnthropometryProfile;
  rirCalibration: RirCalibrationState;
  /** Rolling best calibrated e1RM per exerciseId */
  exerciseE1rm: Record<string, number>;
  /** Per-structure tendon & joint load state */
  tissues: Record<TissueSite, TissueSiteState>;
  /** Pillar 0: Body-goal weekly stimulus & consistency tracker */
  consistency: ConsistencyState;
  /** Last simulated/processed day index */
  currentDay: number;
  /** Current workout session readiness */
  activeReadiness: ReadinessOutput;
  /** Sets evaluated in the current session, grouped by exerciseId */
  sessionSets: Record<string, EvaluatedSet[]>;
}
