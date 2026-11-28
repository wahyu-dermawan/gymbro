/**
 * Curated biomechanics exercise database covering Full Gym, Dumbbells-Only, and
 * Zero-Equipment Bodyweight Home workouts—with biomechanical bodyweight load fractions
 * (beta * bodyMassKg) and leverage progressions.
 */

import type { EquipmentProfile, ExerciseDefinition } from './types.ts';

const EQUIPMENT_RANK: Record<EquipmentProfile, number> = {
  bodyweight_home: 0,
  dumbbells_only: 1,
  full_gym: 2,
};

export function isExerciseAvailable(
  exercise: ExerciseDefinition,
  userEquipment: EquipmentProfile,
): boolean {
  return EQUIPMENT_RANK[exercise.equipmentRequired] <= EQUIPMENT_RANK[userEquipment];
}

export const EXERCISE_DB: Record<string, ExerciseDefinition> = {
  // ---------------- FULL GYM / BARBELL / MACHINE ----------------
  back_squat: {
    id: 'back_squat',
    name: 'Back Squat',
    aliases: ['squat', 'sq', 'bs', 'high bar', 'high-bar', 'hbbs', 'low bar', 'low-bar', 'lbbs'],
    pattern: 'squat',
    equipmentRequired: 'full_gym',
    tissueWeights: { patellar_tendon: 0.90, lumbar_l4_s1: 0.75, achilles_tendon: 0.35 },
    muscleWeights: { quads: 0.85, glutes: 0.70, hamstrings: 0.20 },
    systemicFatigueFactor: 2.4,
    anthropometrySensitivity: 'squat',
    defaultTensionSecondsPerRep: 2.2,
  },
  safety_bar_squat: {
    id: 'safety_bar_squat',
    name: 'Safety-Bar / Front Squat',
    aliases: ['ssb', 'safety bar', 'front squat', 'fs', 'heel elevated squat'],
    pattern: 'squat',
    equipmentRequired: 'full_gym',
    tissueWeights: { patellar_tendon: 1.0, lumbar_l4_s1: 0.55, achilles_tendon: 0.45 },
    muscleWeights: { quads: 1.0, glutes: 0.65 },
    systemicFatigueFactor: 2.0,
    anthropometrySensitivity: 'squat',
    defaultTensionSecondsPerRep: 2.3,
  },
  leg_extension: {
    id: 'leg_extension',
    name: 'Leg Extension / Hack Squat',
    aliases: ['leg ext', 'leg extension', 'hack squat', 'leg press'],
    pattern: 'isolation',
    equipmentRequired: 'full_gym',
    tissueWeights: { patellar_tendon: 0.75 },
    muscleWeights: { quads: 1.0 },
    systemicFatigueFactor: 1.1,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.5,
  },
  conventional_deadlift: {
    id: 'conventional_deadlift',
    name: 'Conventional Deadlift',
    aliases: ['deadlift', 'dl', 'conv deadlift', 'conventional'],
    pattern: 'hinge',
    equipmentRequired: 'full_gym',
    tissueWeights: { lumbar_l4_s1: 1.0, patellar_tendon: 0.30, elbow_epicondyle: 0.25 },
    muscleWeights: { glutes: 0.85, hamstrings: 0.80, lats_back: 0.45, quads: 0.30 },
    systemicFatigueFactor: 3.0,
    anthropometrySensitivity: 'hinge',
    defaultTensionSecondsPerRep: 1.8,
  },
  sumo_deadlift: {
    id: 'sumo_deadlift',
    name: 'Sumo Deadlift',
    aliases: ['sumo', 'sumo deadlift', 'sumo dl'],
    pattern: 'hinge',
    equipmentRequired: 'full_gym',
    tissueWeights: { lumbar_l4_s1: 0.82, patellar_tendon: 0.45, elbow_epicondyle: 0.25 },
    muscleWeights: { glutes: 0.90, quads: 0.55, hamstrings: 0.65, lats_back: 0.35 },
    systemicFatigueFactor: 2.6,
    anthropometrySensitivity: 'hinge',
    defaultTensionSecondsPerRep: 1.8,
  },
  bench_press: {
    id: 'bench_press',
    name: 'Barbell Bench Press',
    aliases: ['bench', 'bp', 'bench press', 'flat bench'],
    pattern: 'horizontal_push',
    equipmentRequired: 'full_gym',
    tissueWeights: { rotator_cuff: 0.85, elbow_epicondyle: 0.65 },
    muscleWeights: { chest: 1.0, arms: 0.55, side_delts: 0.20 },
    systemicFatigueFactor: 1.9,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.0,
  },

  // ---------------- DUMBBELLS / MINIMAL HOME GYM ----------------
  romanian_deadlift: {
    id: 'romanian_deadlift',
    name: 'Romanian Deadlift (RDL)',
    aliases: ['rdl', 'romanian deadlift', 'stiff leg', 'db rdl'],
    pattern: 'hinge',
    equipmentRequired: 'dumbbells_only',
    tissueWeights: { lumbar_l4_s1: 0.85, achilles_tendon: 0.25, elbow_epicondyle: 0.20 },
    muscleWeights: { hamstrings: 1.0, glutes: 0.90, lats_back: 0.25 },
    systemicFatigueFactor: 2.0,
    anthropometrySensitivity: 'hinge',
    defaultTensionSecondsPerRep: 2.8,
  },
  hip_thrust: {
    id: 'hip_thrust',
    name: 'Barbell / Dumbbell Hip Thrust',
    aliases: ['hip thrust', 'thrust'],
    pattern: 'hinge',
    equipmentRequired: 'dumbbells_only',
    tissueWeights: { lumbar_l4_s1: 0.35, patellar_tendon: 0.20 },
    muscleWeights: { glutes: 1.0, hamstrings: 0.35 },
    systemicFatigueFactor: 1.3,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.5,
  },
  incline_press: {
    id: 'incline_press',
    name: 'Incline Dumbbell / Barbell Press',
    aliases: ['incline', 'incline bench', 'incline press', 'incline db'],
    pattern: 'horizontal_push',
    equipmentRequired: 'dumbbells_only',
    tissueWeights: { rotator_cuff: 0.80, elbow_epicondyle: 0.55 },
    muscleWeights: { chest: 1.0, side_delts: 0.45, arms: 0.50 },
    systemicFatigueFactor: 1.6,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.3,
  },
  overhead_press: {
    id: 'overhead_press',
    name: 'Overhead Press (OHP)',
    aliases: ['ohp', 'overhead press', 'shoulder press', 'military press'],
    pattern: 'vertical_push',
    equipmentRequired: 'dumbbells_only',
    tissueWeights: { rotator_cuff: 0.95, elbow_epicondyle: 0.55, lumbar_l4_s1: 0.40 },
    muscleWeights: { side_delts: 0.70, arms: 0.55, chest: 0.30 },
    systemicFatigueFactor: 1.8,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.0,
  },
  lateral_raise: {
    id: 'lateral_raise',
    name: 'Dumbbell / Cable Lateral Raise',
    aliases: ['lat raise', 'lateral raise', 'side delt', 'side raise'],
    pattern: 'isolation',
    equipmentRequired: 'dumbbells_only',
    tissueWeights: { rotator_cuff: 0.45 },
    muscleWeights: { side_delts: 1.0 },
    systemicFatigueFactor: 0.9,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.4,
  },
  pull_up_row: {
    id: 'pull_up_row',
    name: 'Pull-Up / Lat Pulldown / Row',
    aliases: ['pullup', 'pull-up', 'chinup', 'row', 'barbell row', 'db row', 'lat pulldown', 'pulldown'],
    pattern: 'pull',
    equipmentRequired: 'dumbbells_only',
    bodyweightLoadFraction: 1.0,
    progressionNext: 'Add loaded backpack (+5 kg) or slow 3 s eccentric',
    tissueWeights: { elbow_epicondyle: 0.80, rotator_cuff: 0.55, lumbar_l4_s1: 0.35 },
    muscleWeights: { lats_back: 1.0, arms: 0.55, side_delts: 0.25 },
    systemicFatigueFactor: 1.7,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.2,
  },
  arm_isolation: {
    id: 'arm_isolation',
    name: 'Bicep Curl / Tricep Extension',
    aliases: ['curl', 'bicep', 'bicep curl', 'tricep', 'pushdown', 'skullcrusher'],
    pattern: 'isolation',
    equipmentRequired: 'dumbbells_only',
    tissueWeights: { elbow_epicondyle: 0.70 },
    muscleWeights: { arms: 1.0 },
    systemicFatigueFactor: 0.9,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.4,
  },

  // ---------------- ZERO-EQUIPMENT HOME / BODYWEIGHT ----------------
  push_up: {
    id: 'push_up',
    name: 'Push-Up',
    aliases: ['pushup', 'push-up', 'push up', 'pushups', 'decline pushup', 'diamond pushup'],
    pattern: 'horizontal_push',
    equipmentRequired: 'bodyweight_home',
    bodyweightLoadFraction: 0.64,
    progressionNext: 'Feet-Elevated Decline Push-Up, 3 s slow eccentric, or loaded backpack (+5-10 kg)',
    tissueWeights: { rotator_cuff: 0.65, elbow_epicondyle: 0.50 },
    muscleWeights: { chest: 1.0, arms: 0.65, side_delts: 0.30 },
    systemicFatigueFactor: 1.2,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.2,
  },
  pike_push_up: {
    id: 'pike_push_up',
    name: 'Pike Push-Up',
    aliases: ['pike pushup', 'pike push-up', 'pike', 'handstand pushup', 'hspu'],
    pattern: 'vertical_push',
    equipmentRequired: 'bodyweight_home',
    bodyweightLoadFraction: 0.75,
    progressionNext: 'Feet-Elevated Pike Push-Up or slow 3 s eccentric pause',
    tissueWeights: { rotator_cuff: 0.80, elbow_epicondyle: 0.50 },
    muscleWeights: { side_delts: 0.95, arms: 0.60, chest: 0.35 },
    systemicFatigueFactor: 1.3,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.3,
  },
  inverted_row: {
    id: 'inverted_row',
    name: 'Inverted Row / Doorway Towel Row',
    aliases: ['inverted row', 'table row', 'towel row', 'bodyweight row', 'bw row', 'australian pullup'],
    pattern: 'pull',
    equipmentRequired: 'bodyweight_home',
    bodyweightLoadFraction: 0.65,
    progressionNext: 'Elevate feet on chair, pause 2 s at chest, or progress to Pull-Up',
    tissueWeights: { elbow_epicondyle: 0.65, rotator_cuff: 0.45 },
    muscleWeights: { lats_back: 1.0, arms: 0.60, side_delts: 0.30 },
    systemicFatigueFactor: 1.2,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.4,
  },
  bulgarian_split_squat: {
    id: 'bulgarian_split_squat',
    name: 'Bulgarian Split Squat (Unilateral)',
    aliases: ['bss', 'bulgarian split squat', 'split squat', 'lunge', 'pistol squat', 'bw squat', 'air squat'],
    pattern: 'squat',
    equipmentRequired: 'bodyweight_home',
    bodyweightLoadFraction: 0.85,
    isUnilateral: true,
    progressionNext: 'Elevate front heel, slow 3 s eccentric + bottom pause, or wear loaded backpack',
    tissueWeights: { patellar_tendon: 0.90, achilles_tendon: 0.45, lumbar_l4_s1: 0.30 },
    muscleWeights: { quads: 0.95, glutes: 0.85, hamstrings: 0.25 },
    systemicFatigueFactor: 1.5,
    anthropometrySensitivity: 'squat',
    defaultTensionSecondsPerRep: 2.5,
  },
  single_leg_glute_bridge: {
    id: 'single_leg_glute_bridge',
    name: 'Single-Leg Glute Bridge',
    aliases: ['glute bridge', 'sl glute bridge', 'single leg bridge', 'hip bridge'],
    pattern: 'hinge',
    equipmentRequired: 'bodyweight_home',
    bodyweightLoadFraction: 0.70,
    isUnilateral: true,
    progressionNext: 'Elevate shoulders on couch (Single-Leg Hip Thrust) with 3 s peak pause',
    tissueWeights: { lumbar_l4_s1: 0.25 },
    muscleWeights: { glutes: 1.0, hamstrings: 0.55 },
    systemicFatigueFactor: 1.0,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.6,
  },
  nordic_hamstring: {
    id: 'nordic_hamstring',
    name: 'Nordic Hamstring Lowering / Sliding Leg Curl',
    aliases: ['nordic', 'nordic curl', 'hamstring slide', 'sliding curl'],
    pattern: 'hinge',
    equipmentRequired: 'bodyweight_home',
    bodyweightLoadFraction: 0.85,
    progressionNext: 'Extend controlled 3-4 s eccentric lowering depth',
    tissueWeights: { patellar_tendon: 0.25, lumbar_l4_s1: 0.20 },
    muscleWeights: { hamstrings: 1.0, glutes: 0.45 },
    systemicFatigueFactor: 1.3,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 3.0,
  },
  jump_squat: {
    id: 'jump_squat',
    name: 'Jump Squat / Plyometric Squat',
    aliases: ['jump squat', 'plyo', 'box jump', 'squat jump'],
    pattern: 'squat',
    equipmentRequired: 'bodyweight_home',
    bodyweightLoadFraction: 0.85,
    tissueWeights: { patellar_tendon: 0.95, achilles_tendon: 0.85, lumbar_l4_s1: 0.35 },
    muscleWeights: { quads: 0.55, glutes: 0.55, calves: 0.45 },
    systemicFatigueFactor: 1.8,
    anthropometrySensitivity: 'squat',
    defaultTensionSecondsPerRep: 0.6,
    isBallistic: true,
  },
  isometric_spanish_squat: {
    id: 'isometric_spanish_squat',
    name: 'Single-Leg Wall Sit / Isometric Knee Hold',
    aliases: ['iso hold', 'spanish squat', 'wall sit', 'sl wall sit', 'leg ext hold', 'tendon iso', 'patellar iso'],
    pattern: 'isolation',
    equipmentRequired: 'bodyweight_home',
    bodyweightLoadFraction: 0.85,
    isUnilateral: true,
    progressionNext: 'Increase single-leg knee flexion angle or hold backpack (+5-10 kg) for 3-5 s holds',
    tissueWeights: { patellar_tendon: 1.0 },
    muscleWeights: { quads: 0.85 },
    systemicFatigueFactor: 1.1,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 3.0,
  },
  standing_calf_raise: {
    id: 'standing_calf_raise',
    name: 'Single-Leg / Standing Calf Raise',
    aliases: ['calf raise', 'sl calf raise', 'single leg calf raise', 'calves', 'heel raise'],
    pattern: 'isolation',
    equipmentRequired: 'bodyweight_home',
    bodyweightLoadFraction: 1.0,
    isUnilateral: true,
    progressionNext: 'Perform off a step edge with 3 s slow lowering or hold loaded backpack',
    tissueWeights: { achilles_tendon: 1.0 },
    muscleWeights: { calves: 1.0 },
    systemicFatigueFactor: 0.9,
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 3.0,
  },
};

export function resolveExercise(query: string): ExerciseDefinition | null {
  const norm = query.trim().toLowerCase();
  if (EXERCISE_DB[norm]) return EXERCISE_DB[norm];

  for (const ex of Object.values(EXERCISE_DB)) {
    if (ex.name.toLowerCase() === norm || ex.aliases.includes(norm)) {
      return ex;
    }
  }
  let bestMatch: ExerciseDefinition | null = null;
  let bestLen = 0;
  for (const ex of Object.values(EXERCISE_DB)) {
    for (const alias of [ex.id, ex.name.toLowerCase(), ...ex.aliases]) {
      if (norm.includes(alias) && alias.length > bestLen) {
        bestMatch = ex;
        bestLen = alias.length;
      }
    }
  }
  return bestMatch;
}
