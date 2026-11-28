/**
 * Pillar 0: Body-Goal Translator, Anthropometry-Adjusted Movement Impact & Consistency Engine
 *
 * Keeps GymBro anchored to its core user promise:
 * 1. Translate concrete body goals into weekly effective-set budgets per muscle group.
 * 2. Score how well each movement actually builds THAT body given the user's own bone levers.
 * 3. Keep users consistent over 12+ weeks via visible weekly progress bars and automatic
 *    20-minute Minimum-Effective-Dose "Rescue Mode" on low-sleep or busy days.
 */

import { EXERCISE_DB } from './exercises.ts';
import type {
  AnthropometryProfile,
  BodyGoal,
  BodyGoalProfile,
  ConsistencyState,
  EquipmentProfile,
  ExerciseDefinition,
  MuscleGroup,
  MuscleProgress,
  MovementGoalImpact,
  ReadinessOutput,
  RescueWorkoutPlan,
} from './types.ts';

export const ALL_MUSCLE_GROUPS: readonly MuscleGroup[] = [
  'quads',
  'glutes',
  'hamstrings',
  'chest',
  'lats_back',
  'side_delts',
  'arms',
  'calves',
] as const;

export const BODY_GOAL_PROFILES: Record<BodyGoal, BodyGoalProfile> = {
  v_taper_aesthetics: {
    id: 'v_taper_aesthetics',
    label: 'V-Taper & Lean Aesthetics',
    primaryTrainingGoal: 'hypertrophy',
    weeklyTargetSets: {
      side_delts: 14,
      lats_back: 14,
      chest: 12,
      arms: 10,
      quads: 8,
      glutes: 8,
      hamstrings: 6,
      calves: 6,
    },
    minEffectiveWeeklySets: 3,
    priorityMuscles: ['side_delts', 'lats_back', 'chest', 'arms'],
    summary: 'Emphasizes shoulder width, lat sweep, upper chest, and balanced legs with high stimulus-to-fatigue exercises.',
  },
  balanced_hypertrophy: {
    id: 'balanced_hypertrophy',
    label: 'Full-Body Muscle Mass',
    primaryTrainingGoal: 'hypertrophy',
    weeklyTargetSets: {
      quads: 12,
      glutes: 10,
      hamstrings: 10,
      chest: 12,
      lats_back: 12,
      side_delts: 10,
      arms: 10,
      calves: 8,
    },
    minEffectiveWeeklySets: 4,
    priorityMuscles: ['quads', 'chest', 'lats_back', 'glutes', 'side_delts'],
    summary: 'Balanced 10-12 weekly effective sets across all major muscle groups inside the 20-28% VL sweet spot.',
  },
  body_recomp: {
    id: 'body_recomp',
    label: 'Body Recomposition (Lean Out + Keep Muscle)',
    primaryTrainingGoal: 'hypertrophy',
    weeklyTargetSets: {
      quads: 8,
      glutes: 8,
      hamstrings: 6,
      chest: 8,
      lats_back: 10,
      side_delts: 8,
      arms: 6,
      calves: 4,
    },
    minEffectiveWeeklySets: 3,
    priorityMuscles: ['lats_back', 'chest', 'quads', 'glutes'],
    summary: 'High mechanical tension with tighter recovery volume so you keep lean muscle while cutting fat.',
  },
  glute_lower_focus: {
    id: 'glute_lower_focus',
    label: 'Glute & Lower-Body Sculpt',
    primaryTrainingGoal: 'hypertrophy',
    weeklyTargetSets: {
      glutes: 14,
      quads: 12,
      hamstrings: 10,
      lats_back: 8,
      side_delts: 8,
      chest: 6,
      arms: 4,
      calves: 6,
    },
    minEffectiveWeeklySets: 3,
    priorityMuscles: ['glutes', 'quads', 'hamstrings'],
    summary: 'Prioritizes glute, quad, and hamstring development with joint-friendly hip/knee load distribution.',
  },
  athletic_strength: {
    id: 'athletic_strength',
    label: 'Athletic Strength & Resilience',
    primaryTrainingGoal: 'strength',
    weeklyTargetSets: {
      quads: 10,
      glutes: 10,
      hamstrings: 8,
      chest: 8,
      lats_back: 10,
      side_delts: 6,
      arms: 4,
      calves: 6,
    },
    minEffectiveWeeklySets: 3,
    priorityMuscles: ['quads', 'glutes', 'lats_back', 'chest'],
    summary: 'Builds peak force and resilient tendons (<= 22% VL) without excess hypertrophy fatigue.',
  },
};

const RESCUE_EXERCISE_BY_EQUIPMENT: Record<EquipmentProfile, Record<MuscleGroup, string>> = {
  full_gym: {
    quads: 'safety_bar_squat',
    glutes: 'hip_thrust',
    hamstrings: 'romanian_deadlift',
    chest: 'incline_press',
    lats_back: 'pull_up_row',
    side_delts: 'lateral_raise',
    arms: 'arm_isolation',
    calves: 'standing_calf_raise',
  },
  dumbbells_only: {
    quads: 'bulgarian_split_squat',
    glutes: 'hip_thrust',
    hamstrings: 'romanian_deadlift',
    chest: 'incline_press',
    lats_back: 'pull_up_row',
    side_delts: 'lateral_raise',
    arms: 'arm_isolation',
    calves: 'standing_calf_raise',
  },
  bodyweight_home: {
    quads: 'bulgarian_split_squat',
    glutes: 'single_leg_glute_bridge',
    hamstrings: 'nordic_hamstring',
    chest: 'push_up',
    lats_back: 'inverted_row',
    side_delts: 'pike_push_up',
    arms: 'push_up',
    calves: 'standing_calf_raise',
  },
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function emptyMuscleMap(): Record<MuscleGroup, number> {
  return {
    quads: 0,
    glutes: 0,
    hamstrings: 0,
    chest: 0,
    lats_back: 0,
    side_delts: 0,
    arms: 0,
    calves: 0,
  };
}

/**
 * Compute anthropometry-adjusted regional muscle stimulus weights for an exercise.
 * Key BME insight: in squats, a high Hip:Knee moment ratio (long femur / low-bar) shifts
 * stimulus away from quads and toward glutes/posterior chain.
 */
export function getAdjustedMuscleWeights(
  exercise: ExerciseDefinition,
  anthro: AnthropometryProfile,
): Partial<Record<MuscleGroup, number>> {
  const adjusted: Partial<Record<MuscleGroup, number>> = { ...exercise.muscleWeights };

  if (exercise.anthropometrySensitivity === 'squat') {
    const ratio = anthro.squat.hipToKneeMomentRatio; // ~1.0 balanced, >1.3 hip-dominant, <0.85 quad-dominant
    if (adjusted.quads !== undefined) {
      const quadShift = clamp(1 - (ratio - 1.0) * 0.45, 0.45, 1.15);
      adjusted.quads = Number(clamp(adjusted.quads * quadShift, 0.2, 1.0).toFixed(2));
    }
    if (adjusted.glutes !== undefined) {
      const gluteShift = clamp(1 + (ratio - 1.0) * 0.35, 0.75, 1.25);
      adjusted.glutes = Number(clamp(adjusted.glutes * gluteShift, 0.3, 1.0).toFixed(2));
    }
  } else if (exercise.anthropometrySensitivity === 'hinge' && exercise.id === 'conventional_deadlift') {
    // High lumbar lever factor increases axial fatigue relative to prime-mover hypertrophy
    if (adjusted.glutes !== undefined && anthro.deadlift.conventionalLumbarLeverFactor > 1.12) {
      adjusted.glutes = Number(clamp(adjusted.glutes * 0.92, 0.3, 1.0).toFixed(2));
    }
  }

  return adjusted;
}

/**
 * Score how well an exercise serves the user's specific BodyGoal given their bone levers.
 */
export function evaluateMovementImpact(
  exercise: ExerciseDefinition,
  bodyGoal: BodyGoal,
  anthro: AnthropometryProfile,
  equipment: EquipmentProfile = 'full_gym',
): MovementGoalImpact {
  const goalProfile = BODY_GOAL_PROFILES[bodyGoal];
  const adjusted = getAdjustedMuscleWeights(exercise, anthro);

  let weightedPriorityStimulus = 0;
  let totalStimulus = 0;
  for (const muscle of ALL_MUSCLE_GROUPS) {
    const w = adjusted[muscle] ?? 0;
    if (w <= 0) continue;
    totalStimulus += w;
    const isPriority = goalProfile.priorityMuscles.includes(muscle);
    const targetWeight = goalProfile.weeklyTargetSets[muscle] / 14;
    weightedPriorityStimulus += w * (isPriority ? 1.35 : 0.65) * (0.6 + 0.4 * targetWeight);
  }

  // Penalize very high systemic fatigue slightly for pure aesthetic/recomp goals
  const fatiguePenalty =
    goalProfile.primaryTrainingGoal === 'hypertrophy' && exercise.systemicFatigueFactor >= 2.5
      ? 0.80
      : 1.0;

  const stimulusToFatigueRatio = Number(
    (totalStimulus / Math.max(exercise.systemicFatigueFactor, 0.8)).toFixed(2),
  );
  const rawScore = (weightedPriorityStimulus / 1.45) * 100 * fatiguePenalty;
  const goalAlignmentScore = Math.round(clamp(rawScore, 20, 100));

  let insight = `${exercise.name} aligns well (${goalAlignmentScore}/100) with ${goalProfile.label}.`;
  let suggestedAlternative: string | null = null;

  const rescueMap = RESCUE_EXERCISE_BY_EQUIPMENT[equipment];

  // Specific biomechanical goal-mismatch insights (equipment-aware!)
  if (
    exercise.id === 'back_squat' &&
    anthro.squat.hipToKneeMomentRatio >= 1.35 &&
    (bodyGoal === 'balanced_hypertrophy' || bodyGoal === 'v_taper_aesthetics')
  ) {
    insight = `With your hip-dominant build (Hip:Knee ${anthro.squat.hipToKneeMomentRatio}), Back Squat shifts load heavily to glutes/lower back (quads ${(adjusted.quads ?? 0) * 100 | 0}%).`;
    suggestedAlternative =
      equipment === 'bodyweight_home'
        ? 'Heel-Elevated Bulgarian Split Squat or Single-Leg Wall Sit for direct quad growth without machines.'
        : equipment === 'dumbbells_only'
          ? 'Heel-Elevated Dumbbell Bulgarian Split Squat for direct quad growth with lower lumbar fatigue.'
          : 'Safety-Bar / Heel-Elevated Squat or Leg Extension for direct quad growth with lower lumbar fatigue.';
  } else if (
    exercise.id === 'conventional_deadlift' &&
    (bodyGoal === 'v_taper_aesthetics' || bodyGoal === 'body_recomp')
  ) {
    insight = `Conventional Deadlift has high systemic & lumbar fatigue (SFR ${stimulusToFatigueRatio}) relative to ${goalProfile.label}.`;
    suggestedAlternative =
      equipment === 'bodyweight_home'
        ? 'Nordic Hamstring Lowering + Single-Leg Glute Bridge for high posterior-chain stimulus at home.'
        : anthro.deadlift.recommendedStyle === 'sumo'
          ? 'Romanian Deadlift (RDL) for posterior-chain hypertrophy, or Sumo Deadlift for better leverage.'
          : 'Romanian Deadlift (RDL) for higher hamstring/glute stimulus per unit of fatigue.';
  } else if (goalAlignmentScore < 55) {
    const topMissing = goalProfile.priorityMuscles[0];
    const altId = topMissing ? rescueMap[topMissing] : undefined;
    const altName = altId ? EXERCISE_DB[altId]?.name : null;
    insight = `${exercise.name} has lower direct ROI (${goalAlignmentScore}/100) for your ${goalProfile.label} priority muscles.`;
    suggestedAlternative = altName ? `Prioritize ${altName} first in the session while fresh.` : null;
  }

  return {
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    bodyGoal,
    adjustedMuscleWeights: adjusted,
    goalAlignmentScore,
    stimulusToFatigueRatio,
    insight,
    suggestedAlternative,
  };
}

export function buildRescueWorkoutPlan(
  muscleProgress: MuscleProgress[],
  readiness: ReadinessOutput,
  timeAvailableMinutes?: number,
  equipment: EquipmentProfile = 'full_gym',
): RescueWorkoutPlan {
  const lowReadiness = readiness.readinessScore < 65;
  const shortOnTime = timeAvailableMinutes !== undefined && timeAvailableMinutes <= 25;
  const triggered = lowReadiness || shortOnTime;
  const rescueMap = RESCUE_EXERCISE_BY_EQUIPMENT[equipment];

  // Pick top 3 priority muscles with the most remaining weekly sets (deduped by exerciseId)
  const sorted = [...muscleProgress].sort((a, b) => {
    if (a.isPriority !== b.isPriority) return a.isPriority ? -1 : 1;
    return b.remainingSets - a.remainingSets;
  });

  const usedIds = new Set<string>();
  const picks: RescueWorkoutPlan['recommendedMovements'] = [];
  for (const m of sorted) {
    if (picks.length >= 3) break;
    const exId = rescueMap[m.muscle];
    if (usedIds.has(exId)) continue;
    usedIds.add(exId);
    const ex = EXERCISE_DB[exId];
    picks.push({
      exerciseId: exId,
      exerciseName: ex?.name ?? exId,
      targetMuscle: m.muscle,
      sets: 2,
      targetRir: Number(clamp(2.0 + readiness.targetRirShift, 2.0, 3.5).toFixed(1)),
    });
  }

  const locationTag = equipment === 'bodyweight_home' ? 'zero-equipment home ' : '';
  const reason = lowReadiness
    ? `Low readiness (${readiness.readinessScore}/100): 20-min ${locationTag}Minimum-Effective-Dose session preserves muscle & keeps your streak alive.`
    : shortOnTime
      ? `Short on time (${timeAvailableMinutes} min): 20-min ${locationTag}Rescue Mode hits your top 3 lagging priority muscles.`
      : 'Normal readiness — Rescue Mode standing by if today gets hectic.';

  return {
    triggered,
    reason,
    estimatedMinutes: 20,
    recommendedMovements: picks,
  };
}

function computeMuscleProgress(
  bodyGoal: BodyGoal,
  weeklyEffectiveSets: Record<MuscleGroup, number>,
): { muscleProgress: MuscleProgress[]; overallGoalCompletionPct: number } {
  const profile = BODY_GOAL_PROFILES[bodyGoal];
  const muscleProgress: MuscleProgress[] = ALL_MUSCLE_GROUPS.map((muscle) => {
    const completed = Number((weeklyEffectiveSets[muscle] ?? 0).toFixed(1));
    const target = profile.weeklyTargetSets[muscle];
    const remaining = Number(Math.max(0, target - completed).toFixed(1));
    const progressPct = Math.round(clamp((completed / Math.max(target, 1)) * 100, 0, 100));
    return {
      muscle,
      completedEffectiveSets: completed,
      targetWeeklySets: target,
      remainingSets: remaining,
      progressPct,
      isPriority: profile.priorityMuscles.includes(muscle),
    };
  });

  const priorityItems = muscleProgress.filter((m) => m.isPriority);
  const avgPriorityPct =
    priorityItems.reduce((sum, m) => sum + m.progressPct, 0) / Math.max(priorityItems.length, 1);

  return {
    muscleProgress,
    overallGoalCompletionPct: Math.round(avgPriorityPct),
  };
}

export function createInitialConsistencyState(
  bodyGoal: BodyGoal,
  targetDaysPerWeek: number,
  readiness: ReadinessOutput,
  equipment: EquipmentProfile = 'full_gym',
): ConsistencyState {
  const weeklyEffectiveSets = emptyMuscleMap();
  const { muscleProgress, overallGoalCompletionPct } = computeMuscleProgress(
    bodyGoal,
    weeklyEffectiveSets,
  );
  return {
    bodyGoal,
    targetDaysPerWeek,
    daysLoggedThisWeek: [],
    weeklyEffectiveSets,
    weeklyStreakCount: 0,
    overallGoalCompletionPct,
    muscleProgress,
    rescuePlan: buildRescueWorkoutPlan(muscleProgress, readiness, undefined, equipment),
  };
}

/**
 * Accumulate one evaluated set's anthropometry-adjusted effective stimulus into the weekly body-goal progress.
 */
export function recordSetGoalProgress(
  state: ConsistencyState,
  dayIndex: number,
  effectiveStimulusScore: number,
  adjustedWeights: Partial<Record<MuscleGroup, number>>,
  readiness: ReadinessOutput,
  timeAvailableMinutes?: number,
  equipment: EquipmentProfile = 'full_gym',
): ConsistencyState {
  const nextSets: Record<MuscleGroup, number> = { ...state.weeklyEffectiveSets };
  for (const muscle of ALL_MUSCLE_GROUPS) {
    const w = adjustedWeights[muscle] ?? 0;
    if (w > 0) {
      nextSets[muscle] = Number((nextSets[muscle] + effectiveStimulusScore * w).toFixed(2));
    }
  }

  const daysLoggedThisWeek = state.daysLoggedThisWeek.includes(dayIndex)
    ? state.daysLoggedThisWeek
    : [...state.daysLoggedThisWeek, dayIndex];

  const { muscleProgress, overallGoalCompletionPct } = computeMuscleProgress(
    state.bodyGoal,
    nextSets,
  );

  return {
    ...state,
    daysLoggedThisWeek,
    weeklyEffectiveSets: nextSets,
    overallGoalCompletionPct,
    muscleProgress,
    rescuePlan: buildRescueWorkoutPlan(muscleProgress, readiness, timeAvailableMinutes, equipment),
  };
}

/**
 * Roll over weekly counters whenever a new 7-day block begins; increments streak if >= 2 days were logged.
 */
export function advanceConsistencyWeek(
  state: ConsistencyState,
  prevDay: number,
  newDay: number,
  readiness: ReadinessOutput,
  timeAvailableMinutes?: number,
  equipment: EquipmentProfile = 'full_gym',
): ConsistencyState {
  const prevWeek = Math.floor(prevDay / 7);
  const newWeek = Math.floor(newDay / 7);

  if (newWeek <= prevWeek) {
    return {
      ...state,
      rescuePlan: buildRescueWorkoutPlan(state.muscleProgress, readiness, timeAvailableMinutes, equipment),
    };
  }

  const hitWeeklyFloor = state.daysLoggedThisWeek.length >= Math.min(2, state.targetDaysPerWeek);
  const weeksSkipped = newWeek - prevWeek - 1;
  const weeklyStreakCount = hitWeeklyFloor && weeksSkipped === 0 ? state.weeklyStreakCount + 1 : 0;

  const resetSets = emptyMuscleMap();
  const { muscleProgress, overallGoalCompletionPct } = computeMuscleProgress(
    state.bodyGoal,
    resetSets,
  );

  return {
    ...state,
    daysLoggedThisWeek: [],
    weeklyEffectiveSets: resetSets,
    weeklyStreakCount,
    overallGoalCompletionPct,
    muscleProgress,
    rescuePlan: buildRescueWorkoutPlan(muscleProgress, readiness, timeAvailableMinutes, equipment),
  };
}
