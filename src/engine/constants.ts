/**
 * Journal-verified constants and explicitly tagged BME engineering synthesis parameters.
 * Every literature value references its Europe PMC / PubMed ID from bme_literature_synthesis.md.
 */

export const JOURNAL_CONSTANTS = {
  // Pillar 1: Proximity to failure, RIR accuracy, Velocity Loss
  // Refalo et al., 2023 (PMID:36334240, PMC9935748) & Hickmott et al., 2022 (PMID:35038063, PMC8762534)
  // Jukic et al., 2023 (PMID:36178597, PMC9807551)
  VL_HYPERTROPHY_SWEET_SPOT_PCT: [20, 28] as const,
  VL_STRENGTH_SWEET_SPOT_PCT: [10, 22] as const,
  VL_POWER_SWEET_SPOT_PCT: [5, 15] as const,
  // Steele et al., 2017 (PMID:29204323, PMC5712461): SEM of RIR prediction = 2.64 - 3.38 reps
  RIR_PREDICTION_SEM_MIN: 2.64,
  RIR_PREDICTION_SEM_MAX: 3.38,

  // Pillar 2: Tendon Adaptation & Muscle-Tendon Imbalance
  // Bohm, Mersmann & Arampatzis, 2015 (PMID:27747846, PMC4532714): >70% MVC/1RM gives SMD=0.90 vs 0.04 (p<0.00001)
  TENDON_INTENSITY_THRESHOLD_PCT_1RM: 0.70,
  TENDON_LOW_INTENSITY_EFFICIENCY: 0.10, // reflects SMD 0.04 vs 0.90
  // Mersmann, Bohm & Arampatzis, 2017 (PMID:29249987, PMC5717808):
  // Muscle adapts in ~3-4 weeks (21-28d); tendon stiffness requires >= 12 weeks (84d)
  MUSCLE_ADAPTATION_TAU_DAYS: 24,
  TENDON_ADAPTATION_TAU_DAYS: 84,
  // Optimal sustained strain duration per contraction ~3 s (12 s gives no extra gain)
  TENDON_OPTIMAL_STRAIN_SECONDS: 3.0,
  TENDON_PREVENTIVE_PROTOCOL:
    '5 sets x 4 slow/isometric reps at 85-90% MVC with 3 s sustained high-strain hold (Mersmann et al., 2017)',

  // Pillar 3: Anthropometry & Squat/Deadlift Mechanics
  // Demers et al., 2018 (PMID:29997725, PMC6033510): mean squat ankle dorsiflexion ~38.5 deg (SD 5.9)
  REF_SQUAT_ANKLE_DORSIFLEXION_DEG: 38.5,
  REF_TRUNK_TO_THIGH_RATIO: 1.25,
  REF_THIGH_TO_SHANK_RATIO: 1.05,
  REF_APE_INDEX: 1.0,

  // Pillar 4: Acute Sleep Loss & HRV Recording Windows
  // Craven et al., 2022 (PMID:35708888, PMC9584849): <= 6h sleep
  SLEEP_LOSS_THRESHOLD_HOURS: 6.0,
  SLEEP_LOSS_STRENGTH_DELTA: -0.0285, // -2.85% (95% CI -4.47% to -1.23%, p < 0.001)
  SLEEP_LOSS_ENDURANCE_DELTA: -0.0985, // -9.85% (95% CI -19.6% to -0.13%, p = 0.048)
  SLEEP_LOSS_PER_HOUR_AWAKE_DELTA: -0.004, // ~ -0.4% per hour awake prior to training
  // Bourdillon et al., 2017 (PMID:28848382, PMC5554345): min 3 min (1+2) for RMSSD
  HRV_MIN_RMSSD_WINDOW_MINUTES: 3.0,
} as const;

export const BME_SYNTHESIS_PARAMS = {
  // Initial Bayesian prior for RIR underprediction bias by experience (reps)
  INITIAL_RIR_BIAS: {
    novice: { mean: 2.5, variance: 2.25 },
    intermediate: { mean: 1.2, variance: 1.0 },
    advanced: { mean: 0.4, variance: 0.36 },
  },
  // EWMA windows for acute vs chronic mechanical load
  ACUTE_LOAD_TAU_DAYS: 7,
  CHRONIC_LOAD_TAU_DAYS: 28,
  // Imbalance ratio alert thresholds (fast muscle demand EMA / slow tendon adaptation EMA)
  IMBALANCE_CAUTION_THRESHOLD: 1.25,
  IMBALANCE_HIGH_THRESHOLD: 1.45,
  // ACWR spike alert thresholds
  ACWR_CAUTION_THRESHOLD: 1.35,
  ACWR_HIGH_THRESHOLD: 1.55,
  // Bounds on daily readiness multipliers so engine never produces extreme swings
  STRENGTH_MULT_BOUNDS: [0.85, 1.03] as const,
  ENDURANCE_MULT_BOUNDS: [0.78, 1.03] as const,
  HRV_MODIFIER_BOUNDS: [-0.04, 0.02] as const,
} as const;
