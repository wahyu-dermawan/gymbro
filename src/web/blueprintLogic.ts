/**
 * Pure Blueprint View-Model Builder — Zero Duplicated BME Math.
 * Imports all biomechanics, goal budgeting, equipment filtering, and Rescue Mode logic
 * directly from src/engine/.
 */

import {
  ALL_MUSCLE_GROUPS,
  BODY_GOAL_PROFILES,
  EXERCISE_DB,
  analyzeAnthropometry,
  anthropometryFromFeel,
  buildRescueWorkoutPlan,
  evaluateMovementImpact,
  evaluateReadiness,
  getSquatPose,
  isExerciseAvailable,
  type AnthropometryInput,
  type AnthropometryProfile,
  type BodyGoal,
  type EquipmentProfile,
  type ExerciseDefinition,
  type MovementGoalImpact,
  type MuscleGroup,
  type MuscleProgress,
  type RescueWorkoutPlan,
  type SquatFeel,
  type SquatPose,
} from '../engine/index.ts';

export type LeverArchetypeId = 'hip_dominant' | 'balanced' | 'quad_dominant';

export interface BlueprintMoveItem {
  exercise: ExerciseDefinition;
  impact: MovementGoalImpact;
  primaryMuscle: MuscleGroup;
}

export interface BlueprintSwapCallout {
  sourceExerciseName: string;
  headline: string;
  explanation: string;
  swapRecommendation: string;
}

export interface WeeklyMuscleTargetItem {
  muscle: MuscleGroup;
  label: string;
  targetSets: number;
  isPriority: boolean;
  barPct: number;
}

export interface BlueprintResult {
  bodyGoal: BodyGoal;
  goalLabel: string;
  goalShortTitle: string;
  goalSummary: string;
  equipment: EquipmentProfile;
  equipmentLabel: string;
  anthropometryInput: AnthropometryInput;
  anthropometry: AnthropometryProfile;
  squatPose: SquatPose;
  archetype: {
    id: LeverArchetypeId;
    label: string;
    plainSummary: string;
  };
  squatSetupSummary: string;
  hingeSetupSummary: string;
  weeklyTargets: WeeklyMuscleTargetItem[];
  priorityMuscles: MuscleGroup[];
  supportingMuscles: MuscleGroup[];
  topMoves: BlueprintMoveItem[];
  smartSwap: BlueprintSwapCallout;
  rescuePlan: RescueWorkoutPlan;
}

export const GOAL_CARD_META: ReadonlyArray<{
  id: BodyGoal;
  shortTitle: string;
  tagline: string;
  splitLabel: string;
}> = [
  {
    id: 'v_taper_aesthetics',
    shortTitle: 'V-Taper & Lean',
    tagline: 'Wide shoulders, tapered waist',
    splitLabel: '4 Days / Week',
  },
  {
    id: 'balanced_hypertrophy',
    shortTitle: 'Full-Body Muscle',
    tagline: 'Even proportion & density',
    splitLabel: '4 Days / Week',
  },
  {
    id: 'body_recomp',
    shortTitle: 'Recomp',
    tagline: 'Drop fat, keep lean mass',
    splitLabel: '3 Days / Week',
  },
  {
    id: 'glute_lower_focus',
    shortTitle: 'Glutes & Legs',
    tagline: 'Lower-body power & shape',
    splitLabel: '4 Days / Week',
  },
  {
    id: 'athletic_strength',
    shortTitle: 'Athletic',
    tagline: 'Strength, speed & resilient joints',
    splitLabel: '3-4 Days / Week',
  },
] as const;

export const EQUIPMENT_OPTIONS: ReadonlyArray<{
  id: EquipmentProfile;
  label: string;
  shortPill: string;
  helper: string;
}> = [
  {
    id: 'full_gym',
    label: 'Full Gym',
    shortPill: 'Full Gym',
    helper: 'Barbells, machines, cables, and dumbbells.',
  },
  {
    id: 'dumbbells_only',
    label: 'Dumbbells Only',
    shortPill: 'Dumbbells Only',
    helper: 'Dumbbells, bench, and bodyweight moves.',
  },
  {
    id: 'bodyweight_home',
    label: 'Home Bodyweight',
    shortPill: 'Home Bodyweight',
    helper: 'Zero machines or weights. Uses real bodyweight load fractions.',
  },
] as const;

export const SQUAT_FEEL_OPTIONS: ReadonlyArray<{
  id: SquatFeel;
  label: string;
  shortLabel: string;
}> = [
  {
    id: 'forward_lean',
    label: 'Lean forward / feel glutes & back',
    shortLabel: 'Forward lean',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    shortLabel: 'Balanced',
  },
  {
    id: 'upright',
    label: 'Stay upright / feel quads',
    shortLabel: 'Stay upright',
  },
] as const;

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  side_delts: 'Side Delts',
  lats_back: 'Lats & Back',
  chest: 'Chest',
  arms: 'Arms',
  quads: 'Quads',
  glutes: 'Glutes',
  hamstrings: 'Hamstrings',
  calves: 'Calves',
};

const EQUIPMENT_LABEL_MAP: Record<EquipmentProfile, string> = {
  full_gym: 'Full Gym',
  dumbbells_only: 'Dumbbells Only',
  bodyweight_home: 'Home Bodyweight',
};

const GOAL_SHORT_TITLE_MAP: Record<BodyGoal, string> = {
  v_taper_aesthetics: 'V-Taper',
  balanced_hypertrophy: 'Full-Body Muscle',
  body_recomp: 'Recomp',
  glute_lower_focus: 'Glutes & Legs',
  athletic_strength: 'Athletic Strength',
};

function classifyArchetype(anthro: AnthropometryProfile): BlueprintResult['archetype'] {
  if (
    anthro.squat.hipToKneeMomentRatio >= 1.2 ||
    anthro.ratios.trunkToThigh < 1.15 ||
    anthro.ratios.thighToShank > 1.12
  ) {
    return {
      id: 'hip_dominant',
      label: 'Hip-Dominant Build',
      plainSummary:
        'Longer thigh leverage naturally shifts flat squats toward your glutes and lower back.',
    };
  }
  if (anthro.squat.hipToKneeMomentRatio <= 0.92 || anthro.ratios.trunkToThigh > 1.35) {
    return {
      id: 'quad_dominant',
      label: 'Quad-Dominant Upright Build',
      plainSummary:
        'Longer torso leverage keeps you upright at depth for direct quad stimulus.',
    };
  }
  return {
    id: 'balanced',
    label: 'Balanced Lever Build',
    plainSummary:
      'Balanced torso and leg proportions share squat load evenly across hips and knees.',
  };
}

function getPrimaryMuscle(impact: MovementGoalImpact): MuscleGroup {
  let best: MuscleGroup = 'quads';
  let bestWeight = -1;
  for (const muscle of ALL_MUSCLE_GROUPS) {
    const w = impact.adjustedMuscleWeights[muscle] ?? 0;
    if (w > bestWeight) {
      bestWeight = w;
      best = muscle;
    }
  }
  return best;
}

function titleCaseToken(token: string): string {
  return token
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function formatSquatSetup(
  anthro: AnthropometryProfile,
  archetypeId: LeverArchetypeId,
  equipment: EquipmentProfile,
): string {
  const stance = titleCaseToken(anthro.squat.recommendedStance);
  if (equipment === 'bodyweight_home') {
    return archetypeId === 'hip_dominant' || anthro.squat.ankleMobilityLimited
      ? 'Heel-elevated split squat'
      : 'Unilateral split squat';
  }
  if (equipment === 'dumbbells_only') {
    return archetypeId === 'hip_dominant' || anthro.squat.ankleMobilityLimited
      ? `${stance} stance · Heel-elevated DB`
      : `${stance} stance · Goblet / Split`;
  }
  return `${stance} stance · ${titleCaseToken(anthro.squat.recommendedBarPlacement)}`;
}

function formatHingeSetup(anthro: AnthropometryProfile, equipment: EquipmentProfile): string {
  if (equipment === 'bodyweight_home') {
    return 'Nordic + Single-Leg Glute Bridge';
  }
  if (anthro.deadlift.recommendedStyle === 'sumo') {
    const pct = Math.round(
      (1 - anthro.deadlift.sumoLumbarLeverFactor / anthro.deadlift.conventionalLumbarLeverFactor) *
        100,
    );
    return `Sumo (~${Math.max(10, pct)}% shorter lower-back lever)`;
  }
  if (anthro.ratios.apeIndex >= 1.02) {
    return 'Conventional (favorable arm reach)';
  }
  return 'Conventional or Trap Bar';
}

function buildSmartSwap(
  bodyGoal: BodyGoal,
  anthro: AnthropometryProfile,
  archetypeId: LeverArchetypeId,
  equipment: EquipmentProfile,
): BlueprintSwapCallout {
  const squatEval = evaluateMovementImpact(EXERCISE_DB.back_squat!, bodyGoal, anthro, equipment);
  if (squatEval.suggestedAlternative) {
    return {
      sourceExerciseName: 'Flat Back Squat',
      headline: `Why smart swaps beat flat back squats for your build`,
      explanation: squatEval.insight,
      swapRecommendation: squatEval.suggestedAlternative,
    };
  }

  const deadliftEval = evaluateMovementImpact(
    EXERCISE_DB.conventional_deadlift!,
    bodyGoal,
    anthro,
    equipment,
  );
  if (deadliftEval.suggestedAlternative) {
    return {
      sourceExerciseName: 'Conventional Deadlift',
      headline: `Higher return than heavy floor deadlifts for ${GOAL_SHORT_TITLE_MAP[bodyGoal]}`,
      explanation: deadliftEval.insight,
      swapRecommendation: deadliftEval.suggestedAlternative,
    };
  }

  if (archetypeId === 'hip_dominant' || anthro.squat.ankleMobilityLimited) {
    const swap =
      equipment === 'bodyweight_home'
        ? 'Heel-Elevated Bulgarian Split Squat keeps your torso upright so your quads work before your lower back fatigues.'
        : equipment === 'dumbbells_only'
          ? 'Heel-Elevated Dumbbell Bulgarian Split Squat lets you sink straight down for direct quad stimulus.'
          : 'Safety-Bar or Heel-Elevated Squat lets you stay upright and load your quads directly.';
    return {
      sourceExerciseName: 'Flat Back Squat',
      headline: 'Better quad leverage for your build',
      explanation:
        'Your natural forward lean shifts flat squats toward hips and lower back before quads reach full stimulus.',
      swapRecommendation: swap,
    };
  }

  return {
    sourceExerciseName: 'Generic Split Templates',
    headline: `Your build handles upright squats cleanly`,
    explanation:
      'Your balanced proportions let you load primary patterns directly without fighting excessive forward lean.',
    swapRecommendation:
      equipment === 'bodyweight_home'
        ? 'Progress Bulgarian Split Squat & Push-Up depth with slow 3s eccentrics to keep tension high at home.'
        : equipment === 'dumbbells_only'
          ? 'Pair Incline DB Press + Dumbbell RDL + Bulgarian Split Squat for high weekly stimulus per joint strain.'
          : 'Anchor your week around your Top 3 moves and track effective sets inside 1-3 reps in reserve.',
  };
}

export function buildBlueprint(params: {
  bodyGoal: BodyGoal;
  equipment: EquipmentProfile;
  squatFeel: SquatFeel;
  customAnthropometry?: AnthropometryInput | null;
}): BlueprintResult {
  const { bodyGoal, equipment, squatFeel, customAnthropometry } = params;
  const profile = BODY_GOAL_PROFILES[bodyGoal];
  const anthropometryInput = customAnthropometry ?? anthropometryFromFeel(squatFeel, 178, 75);
  const anthropometry = analyzeAnthropometry(anthropometryInput);
  const squatPose = getSquatPose(anthropometryInput);
  const archetype = classifyArchetype(anthropometry);

  // Deterministic Top-3 selection per docs/marketing.md (zero ad-hoc math)
  const eligible = Object.values(EXERCISE_DB).filter((ex) => {
    if (!isExerciseAvailable(ex, equipment)) return false;
    if (bodyGoal !== 'athletic_strength' && ex.isBallistic) return false;
    return true;
  });

  const scored: BlueprintMoveItem[] = eligible
    .map((exercise) => {
      const impact = evaluateMovementImpact(exercise, bodyGoal, anthropometry, equipment);
      return {
        exercise,
        impact,
        primaryMuscle: getPrimaryMuscle(impact),
      };
    })
    .sort((a, b) => {
      if (b.impact.goalAlignmentScore !== a.impact.goalAlignmentScore) {
        return b.impact.goalAlignmentScore - a.impact.goalAlignmentScore;
      }
      return b.impact.stimulusToFatigueRatio - a.impact.stimulusToFatigueRatio;
    });

  const topMoves: BlueprintMoveItem[] = [];
  const usedMuscles = new Set<MuscleGroup>();
  const usedIds = new Set<string>();

  if (scored[0]) {
    topMoves.push(scored[0]);
    usedMuscles.add(scored[0].primaryMuscle);
    usedIds.add(scored[0].exercise.id);
  }

  for (let slot = 1; slot < 3; slot++) {
    const priorityPick = scored.find(
      (item) =>
        !usedIds.has(item.exercise.id) &&
        !usedMuscles.has(item.primaryMuscle) &&
        profile.priorityMuscles.includes(item.primaryMuscle),
    );
    const diversePick =
      priorityPick ??
      scored.find((item) => !usedIds.has(item.exercise.id) && !usedMuscles.has(item.primaryMuscle)) ??
      scored.find((item) => !usedIds.has(item.exercise.id));

    if (diversePick) {
      topMoves.push(diversePick);
      usedMuscles.add(diversePick.primaryMuscle);
      usedIds.add(diversePick.exercise.id);
    }
  }

  // Weekly target bars sorted by priority then weeklyTargetSets DESC
  const maxWeeklySets = Math.max(
    ...ALL_MUSCLE_GROUPS.map((m) => profile.weeklyTargetSets[m]),
    1,
  );
  const weeklyTargets: WeeklyMuscleTargetItem[] = [...ALL_MUSCLE_GROUPS]
    .map((muscle) => {
      const targetSets = profile.weeklyTargetSets[muscle];
      const isPriority = profile.priorityMuscles.includes(muscle);
      return {
        muscle,
        label: MUSCLE_LABELS[muscle],
        targetSets,
        isPriority,
        barPct: Math.round((targetSets / maxWeeklySets) * 100),
      };
    })
    .sort((a, b) => {
      if (a.isPriority !== b.isPriority) return a.isPriority ? -1 : 1;
      return b.targetSets - a.targetSets;
    });

  const priorityMuscles = profile.priorityMuscles;
  const supportingMuscles = ALL_MUSCLE_GROUPS.filter(
    (m) => !priorityMuscles.includes(m) && profile.weeklyTargetSets[m] >= 6,
  );

  // 20-Min Rescue Mode preview computed directly by Pillar 0 engine
  const baselineReadiness = evaluateReadiness({
    sleepHours: 7.5,
    hoursAwake: 6,
    sessionTimeOfDay: 'PM',
  });
  const initialProgress: MuscleProgress[] = ALL_MUSCLE_GROUPS.map((muscle) => ({
    muscle,
    completedEffectiveSets: 0,
    targetWeeklySets: profile.weeklyTargetSets[muscle],
    remainingSets: profile.weeklyTargetSets[muscle],
    progressPct: 0,
    isPriority: profile.priorityMuscles.includes(muscle),
  }));
  const rescuePlan = buildRescueWorkoutPlan(initialProgress, baselineReadiness, 20, equipment);

  return {
    bodyGoal,
    goalLabel: profile.label,
    goalShortTitle: GOAL_SHORT_TITLE_MAP[bodyGoal],
    goalSummary: profile.summary,
    equipment,
    equipmentLabel: EQUIPMENT_LABEL_MAP[equipment],
    anthropometryInput,
    anthropometry,
    squatPose,
    archetype,
    squatSetupSummary: formatSquatSetup(anthropometry, archetype.id, equipment),
    hingeSetupSummary: formatHingeSetup(anthropometry, equipment),
    weeklyTargets,
    priorityMuscles,
    supportingMuscles,
    topMoves,
    smartSwap: buildSmartSwap(bodyGoal, anthropometry, archetype.id, equipment),
    rescuePlan,
  };
}

export function formatCopyPlanText(blueprint: BlueprintResult, originUrl: string): string {
  const topTargets = blueprint.weeklyTargets
    .slice(0, 4)
    .map((t) => `${t.label} ${t.targetSets} sets/wk`)
    .join(' · ');
  const topMovesLine = blueprint.topMoves
    .map((m) => `${m.exercise.name} (${m.impact.goalAlignmentScore}/100)`)
    .join(', ');
  const rescueLine = blueprint.rescuePlan.recommendedMovements
    .map((m) => `${m.exerciseName} (${m.sets} sets)`)
    .join(' + ');

  const cleanOrigin = originUrl.replace(/\/$/, '');
  return [
    `My ${blueprint.goalShortTitle} Blueprint (GymBro — ${blueprint.equipmentLabel} | ${blueprint.archetype.label})`,
    `Weekly targets: ${topTargets}`,
    `Top 3 moves: ${topMovesLine}`,
    `20-Min Rescue Mode: ${rescueLine}`,
    `Build yours free in 15s (no login): ${cleanOrigin}/blueprint?utm_source=card_share&utm_medium=text`,
  ].join('\n');
}
