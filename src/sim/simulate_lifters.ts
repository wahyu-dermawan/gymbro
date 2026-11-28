/**
 * Phase 2: Synthetic Lifter Physiological Verification Simulator
 *
 * Stress-tests the coupled 4-pillar GymBro BME Engine across 5 realistic personas
 * to verify realistic numbers, safe bounds, and journal-consistent behavior.
 */

import { GymBroEngine, analyzeAnthropometry, evaluateReadiness, type UserProfile } from '../engine/index.ts';

function banner(title: string): void {
  console.log('\n' + '='.repeat(78));
  console.log(`  ${title}`);
  console.log('='.repeat(78));
}

// ---------------------------------------------------------------------------
// SCENARIO 1: Anthropometry Comparison (Long-Femur vs Long-Torso)
// ---------------------------------------------------------------------------
banner('SCENARIO 1: Pillar 3 Anthropometric Lever Comparison');

const longFemur = analyzeAnthropometry({
  heightCm: 184,
  bodyMassKg: 82,
  torsoCm: 48,
  femurCm: 46,
  tibiaCm: 39,
  armSpanCm: 178,
  ankleDorsiflexionDeg: 30,
});

const longTorso = analyzeAnthropometry({
  heightCm: 174,
  bodyMassKg: 75,
  torsoCm: 56,
  femurCm: 39,
  tibiaCm: 40,
  armSpanCm: 183,
  ankleDorsiflexionDeg: 42,
});

console.table([
  {
    Archetype: 'Long-Femur / Tight Ankle',
    'Trunk/Thigh': longFemur.ratios.trunkToThigh,
    'Thigh/Shank': longFemur.ratios.thighToShank,
    'Ape Index': longFemur.ratios.apeIndex,
    'Squat Stance': longFemur.squat.recommendedStance,
    'Bar Placement': longFemur.squat.recommendedBarPlacement,
    'Trunk Lean': `${longFemur.squat.estimatedTrunkLeanDeg} deg`,
    'Hip:Knee': longFemur.squat.hipToKneeMomentRatio,
    'Deadlift': longFemur.deadlift.recommendedStyle,
  },
  {
    Archetype: 'Long-Torso / Mobile Ankle',
    'Trunk/Thigh': longTorso.ratios.trunkToThigh,
    'Thigh/Shank': longTorso.ratios.thighToShank,
    'Ape Index': longTorso.ratios.apeIndex,
    'Squat Stance': longTorso.squat.recommendedStance,
    'Bar Placement': longTorso.squat.recommendedBarPlacement,
    'Trunk Lean': `${longTorso.squat.estimatedTrunkLeanDeg} deg`,
    'Hip:Knee': longTorso.squat.hipToKneeMomentRatio,
    'Deadlift': longTorso.deadlift.recommendedStyle,
  },
]);

// ---------------------------------------------------------------------------
// SCENARIO 2: Sleep Loss AM vs PM + HRV (Craven et al. 2022)
// ---------------------------------------------------------------------------
banner('SCENARIO 2: Pillar 4 Sleep Deprivation (5h sleep) AM vs PM + Watch HRV');

const rNormal = evaluateReadiness({ sleepHours: 8, hoursAwake: 6, sessionTimeOfDay: 'AM' });
const rSleepAm = evaluateReadiness({
  sleepHours: 4.5,
  hoursAwake: 2.5,
  sessionTimeOfDay: 'AM',
  sleepLossPattern: 'late_restriction',
});
const rSleepPm = evaluateReadiness({
  sleepHours: 4.5,
  hoursAwake: 14,
  sessionTimeOfDay: 'PM',
  sleepLossPattern: 'late_restriction',
  morningRmssdMs: 36,
  rmssdWindowMinutes: 4,
  baselineLnRmssdMean: Math.log(58),
  baselineLnRmssdSd: 0.16,
  restingHrDeltaBpm: 6,
});

console.table([
  {
    Condition: 'Well-rested (8h, AM)',
    Score: rNormal.readinessScore,
    StrengthMult: rNormal.strengthMultiplier,
    EnduranceMult: rNormal.enduranceMultiplier,
    RirShift: `+${rNormal.targetRirShift}`,
  },
  {
    Condition: '4.5h sleep, 2.5h awake (AM)',
    Score: rSleepAm.readinessScore,
    StrengthMult: rSleepAm.strengthMultiplier,
    EnduranceMult: rSleepAm.enduranceMultiplier,
    RirShift: `+${rSleepAm.targetRirShift}`,
  },
  {
    Condition: '4.5h sleep, 14h awake + low HRV (PM)',
    Score: rSleepPm.readinessScore,
    StrengthMult: rSleepPm.strengthMultiplier,
    EnduranceMult: rSleepPm.enduranceMultiplier,
    RirShift: `+${rSleepPm.targetRirShift}`,
  },
]);
console.log('PM Summary:', rSleepPm.summary);

// ---------------------------------------------------------------------------
// SCENARIO 3: Novice Notepad Session + Bayesian RIR Calibration
// ---------------------------------------------------------------------------
banner('SCENARIO 3: Pillar 1 Notepad Logging + Novice RIR Calibration');

const noviceProfile: UserProfile = {
  id: 'novice-1',
  goal: 'hypertrophy',
  experience: 'novice',
  anthropometry: {
    heightCm: 175,
    bodyMassKg: 74,
    torsoCm: 52,
    femurCm: 41,
    tibiaCm: 39,
    ankleDorsiflexionDeg: 38,
  },
  loadIncrementKg: 2.5,
};

const noviceEngine = new GymBroEngine(noviceProfile);
const notepadInputs = [
  'squat 60kg x 8 @8',
  '70kg x 8 @8',
  '72.5kg x 11 @10 amrap', // Objective momentary failure anchor calibrates novice RIR bias!
];

for (const line of notepadInputs) {
  const res = noviceEngine.logNotepadLine(line);
  const cal = noviceEngine.getState().rirCalibration;
  console.log(
    `Input: "${line.padEnd(22)}" | RIR rep:${res.evaluatedSet.reportedRir} -> cal:${res.evaluatedSet.calibratedRir} | VL:${res.evaluatedSet.estimatedVelocityLossPct}% | e1RM:${res.evaluatedSet.estimated1RM}kg | Bias:${cal.biasMeanReps} -> Cue: ${res.nextSet.cue}`,
  );
}

// ---------------------------------------------------------------------------
// SCENARIO 4: 6-Week Tendon Imbalance Simulation (Ballistic/Light vs Heavy-Slow)
// ---------------------------------------------------------------------------
banner('SCENARIO 4: Pillar 2 6-Week Muscle-Tendon Imbalance Simulation');

const baseAdv: UserProfile = {
  ...noviceProfile,
  id: 'adv-sim',
  experience: 'advanced',
};

const jumper = new GymBroEngine({ ...baseAdv, id: 'jumper-light' });
const heavySlow = new GymBroEngine({ ...baseAdv, id: 'heavy-slow' });

// Seed baseline squat e1RM (~150 kg)
jumper.logSet({ exerciseId: 'back_squat', loadKg: 120, reps: 5, rir: 2 });
heavySlow.logSet({ exerciseId: 'back_squat', loadKg: 120, reps: 5, rir: 2 });

for (let day = 1; day <= 42; day++) {
  jumper.startDay(day, { sleepHours: 7.5, hoursAwake: 5, sessionTimeOfDay: 'AM' });
  heavySlow.startDay(day, { sleepHours: 7.5, hoursAwake: 5, sessionTimeOfDay: 'AM' });

  if (day % 2 === 0) {
    // Jumper / light-volume athlete: 4x15 @ 55% 1RM + 4x8 plyo jump squats (starves >70% 3s tendon gate)
    for (let s = 0; s < 4; s++) {
      jumper.logSet({ exerciseId: 'back_squat', loadKg: 82.5, reps: 15, rir: 1, tensionSecondsPerRep: 1.2 });
      jumper.logSet({ exerciseId: 'jump_squat', loadKg: 40, reps: 8, rir: 3 });
    }
    // Heavy-slow strength lifter: 4x5 @ 82% 1RM with 3s controlled tension
    for (let s = 0; s < 4; s++) {
      heavySlow.logSet({ exerciseId: 'back_squat', loadKg: 125, reps: 5, rir: 2, tensionSecondsPerRep: 3.0 });
    }
  }
}
jumper.endDay();
heavySlow.endDay();

const pJumper = jumper.getState().tissues.patellar_tendon;
const pHeavy = heavySlow.getState().tissues.patellar_tendon;

console.table([
  {
    Protocol: '6wk High-Vol Light + Plyo Jump Squats',
    MuscleEMA: pJumper.muscleDemandEma,
    TendonEMA: pJumper.tendonAdaptationEma,
    ImbalanceRatio: pJumper.imbalanceIndex,
    ACWR: pJumper.acwr,
    Risk: pJumper.riskLevel,
  },
  {
    Protocol: '6wk Heavy (>80% 1RM) 3s Slow Squats',
    MuscleEMA: pHeavy.muscleDemandEma,
    TendonEMA: pHeavy.tendonAdaptationEma,
    ImbalanceRatio: pHeavy.imbalanceIndex,
    ACWR: pHeavy.acwr,
    Risk: pHeavy.riskLevel,
  },
]);

if (pJumper.alert) {
  console.log('Jumper Alert:       ', pJumper.alert);
  console.log('Preventive Rx:      ', pJumper.preventivePrescription);
}

// ---------------------------------------------------------------------------
// SCENARIO 5: Pillar 0 Body-Goal Alignment + 20-Min Consistency Rescue Mode
// ---------------------------------------------------------------------------
banner('SCENARIO 5: Pillar 0 Body-Goal Movement Match & Rescue Mode');

const vTaperLifter = new GymBroEngine({
  id: 'vtaper-long-femur',
  goal: 'hypertrophy',
  bodyGoal: 'v_taper_aesthetics',
  targetDaysPerWeek: 3,
  experience: 'intermediate',
  anthropometry: {
    heightCm: 184,
    bodyMassKg: 82,
    torsoCm: 48,
    femurCm: 46,
    tibiaCm: 39,
    armSpanCm: 178,
    ankleDorsiflexionDeg: 30,
  },
});

const sqImpact = vTaperLifter.logNotepadLine('squat 100kg x 8 @8');
const dlImpact = vTaperLifter.logNotepadLine('deadlift 130kg x 5 @8');
const latImpact = vTaperLifter.logNotepadLine('lat raise 12kg x 12 @8');

console.table([
  {
    Lift: sqImpact.exerciseName,
    GoalScore: `${sqImpact.movementImpact.goalAlignmentScore}/100`,
    SFR: sqImpact.movementImpact.stimulusToFatigueRatio,
    SwapSuggestion: sqImpact.movementImpact.suggestedAlternative ?? 'Keep as-is',
  },
  {
    Lift: dlImpact.exerciseName,
    GoalScore: `${dlImpact.movementImpact.goalAlignmentScore}/100`,
    SFR: dlImpact.movementImpact.stimulusToFatigueRatio,
    SwapSuggestion: dlImpact.movementImpact.suggestedAlternative ?? 'Keep as-is',
  },
  {
    Lift: latImpact.exerciseName,
    GoalScore: `${latImpact.movementImpact.goalAlignmentScore}/100`,
    SFR: latImpact.movementImpact.stimulusToFatigueRatio,
    SwapSuggestion: latImpact.movementImpact.suggestedAlternative ?? 'Keep as-is',
  },
]);

// Simulate a busy/low-sleep PM day -> automatic 20-min Rescue Mode
vTaperLifter.startDay(2, {
  sleepHours: 4.5,
  hoursAwake: 14,
  sessionTimeOfDay: 'PM',
  sleepLossPattern: 'late_restriction',
});
const rescue = vTaperLifter.getState().consistency.rescuePlan;
console.log('Rescue Mode Triggered:', rescue.triggered, '|', rescue.reason);
console.log(
  '20-Min Rescue Plan:',
  rescue.recommendedMovements
    .map((m) => `${m.exerciseName} (${m.sets} sets @ RIR ${m.targetRir} -> ${m.targetMuscle})`)
    .join(' + '),
);

// ---------------------------------------------------------------------------
// SCENARIO 6: Zero-Equipment Home Bodyweight Lifter
// ---------------------------------------------------------------------------
banner('SCENARIO 6: Zero-Equipment Home Workout (No Machines)');

const homeLifter = new GymBroEngine({
  id: 'home-calisthenics',
  goal: 'hypertrophy',
  bodyGoal: 'v_taper_aesthetics',
  equipment: 'bodyweight_home',
  experience: 'novice',
  anthropometry: {
    heightCm: 175,
    bodyMassKg: 75,
    torsoCm: 51,
    femurCm: 42,
    tibiaCm: 39,
    ankleDorsiflexionDeg: 36,
  },
});

const homeLines = [
  'pushup x 18 @8',
  'pike pushup x 10 @8',
  'inverted row x 12 @8',
  'bss x 12 @8 3s',
];

for (const line of homeLines) {
  const res = homeLifter.logNotepadLine(line);
  console.log(
    `Home Input: "${line.padEnd(22)}" | EffLoad:${res.evaluatedSet.effectiveLoadKg}kg | e1RM:${res.evaluatedSet.estimated1RM}kg | Goal:${res.movementImpact.goalAlignmentScore}/100 -> ${res.nextSet.cue}`,
  );
}

homeLifter.startDay(1, { sleepHours: 7.5, hoursAwake: 6, sessionTimeOfDay: 'PM' }, 20);
const homeRescue = homeLifter.getState().consistency.rescuePlan;
console.log(
  'Home 20-Min Rescue Plan:',
  homeRescue.recommendedMovements.map((m) => `${m.exerciseName} (${m.sets}x @ RIR ${m.targetRir})`).join(' + '),
);
