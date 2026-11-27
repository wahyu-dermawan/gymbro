/**
 * Curated biomechanics exercise database mapping common gym lifts to tracked
 * connective tissue stress weights, anthropometric lever sensitivity, and default tension duration.
 */

import type { ExerciseDefinition } from './types.ts';

export const EXERCISE_DB: Record<string, ExerciseDefinition> = {
  back_squat: {
    id: 'back_squat',
    name: 'Back Squat',
    aliases: ['squat', 'sq', 'bs', 'high bar', 'high-bar', 'hbbs', 'low bar', 'low-bar', 'lbbs'],
    pattern: 'squat',
    tissueWeights: {
      patellar_tendon: 0.90,
      lumbar_l4_s1: 0.75,
      achilles_tendon: 0.35,
    },
    anthropometrySensitivity: 'squat',
    defaultTensionSecondsPerRep: 2.2,
  },
  safety_bar_squat: {
    id: 'safety_bar_squat',
    name: 'Safety-Bar / Front Squat',
    aliases: ['ssb', 'safety bar', 'front squat', 'fs'],
    pattern: 'squat',
    tissueWeights: {
      patellar_tendon: 1.0,
      lumbar_l4_s1: 0.55,
      achilles_tendon: 0.45,
    },
    anthropometrySensitivity: 'squat',
    defaultTensionSecondsPerRep: 2.3,
  },
  jump_squat: {
    id: 'jump_squat',
    name: 'Jump Squat / Plyometric Squat',
    aliases: ['jump squat', 'plyo', 'box jump', 'squat jump'],
    pattern: 'squat',
    tissueWeights: {
      patellar_tendon: 0.95,
      achilles_tendon: 0.85,
      lumbar_l4_s1: 0.35,
    },
    anthropometrySensitivity: 'squat',
    defaultTensionSecondsPerRep: 0.6,
    isBallistic: true,
  },
  conventional_deadlift: {
    id: 'conventional_deadlift',
    name: 'Conventional Deadlift',
    aliases: ['deadlift', 'dl', 'conv deadlift', 'conventional'],
    pattern: 'hinge',
    tissueWeights: {
      lumbar_l4_s1: 1.0,
      patellar_tendon: 0.30,
      elbow_epicondyle: 0.25,
    },
    anthropometrySensitivity: 'hinge',
    defaultTensionSecondsPerRep: 1.8,
  },
  sumo_deadlift: {
    id: 'sumo_deadlift',
    name: 'Sumo Deadlift',
    aliases: ['sumo', 'sumo deadlift', 'sumo dl'],
    pattern: 'hinge',
    tissueWeights: {
      lumbar_l4_s1: 0.82,
      patellar_tendon: 0.45,
      elbow_epicondyle: 0.25,
    },
    anthropometrySensitivity: 'hinge',
    defaultTensionSecondsPerRep: 1.8,
  },
  romanian_deadlift: {
    id: 'romanian_deadlift',
    name: 'Romanian Deadlift (RDL)',
    aliases: ['rdl', 'romanian deadlift', 'stiff leg'],
    pattern: 'hinge',
    tissueWeights: {
      lumbar_l4_s1: 0.85,
      achilles_tendon: 0.25,
      elbow_epicondyle: 0.20,
    },
    anthropometrySensitivity: 'hinge',
    defaultTensionSecondsPerRep: 2.8,
  },
  bench_press: {
    id: 'bench_press',
    name: 'Barbell Bench Press',
    aliases: ['bench', 'bp', 'bench press', 'flat bench'],
    pattern: 'horizontal_push',
    tissueWeights: {
      rotator_cuff: 0.85,
      elbow_epicondyle: 0.65,
    },
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.0,
  },
  overhead_press: {
    id: 'overhead_press',
    name: 'Overhead Press (OHP)',
    aliases: ['ohp', 'overhead press', 'shoulder press', 'military press'],
    pattern: 'vertical_push',
    tissueWeights: {
      rotator_cuff: 0.95,
      elbow_epicondyle: 0.55,
      lumbar_l4_s1: 0.40,
    },
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.0,
  },
  pull_up_row: {
    id: 'pull_up_row',
    name: 'Pull-Up / Barbell Row',
    aliases: ['pullup', 'pull-up', 'chinup', 'row', 'barbell row', 'lat pulldown'],
    pattern: 'pull',
    tissueWeights: {
      elbow_epicondyle: 0.80,
      rotator_cuff: 0.55,
      lumbar_l4_s1: 0.35,
    },
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 2.2,
  },
  isometric_spanish_squat: {
    id: 'isometric_spanish_squat',
    name: 'Heavy Slow / Isometric Knee Extension Hold',
    aliases: ['iso hold', 'spanish squat', 'leg ext hold', 'tendon iso', 'patellar iso'],
    pattern: 'isolation',
    tissueWeights: {
      patellar_tendon: 1.0,
    },
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 3.0,
  },
  standing_calf_raise: {
    id: 'standing_calf_raise',
    name: 'Standing Calf Raise',
    aliases: ['calf raise', 'calves', 'heel raise'],
    pattern: 'isolation',
    tissueWeights: {
      achilles_tendon: 1.0,
    },
    anthropometrySensitivity: 'none',
    defaultTensionSecondsPerRep: 3.0,
  },
};

export function resolveExercise(query: string): ExerciseDefinition | null {
  const norm = query.trim().toLowerCase();
  if (EXERCISE_DB[norm]) return EXERCISE_DB[norm];

  // Exact alias match first
  for (const ex of Object.values(EXERCISE_DB)) {
    if (ex.name.toLowerCase() === norm || ex.aliases.includes(norm)) {
      return ex;
    }
  }
  // Substring match (longest alias wins to avoid "squat" beating "jump squat")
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
