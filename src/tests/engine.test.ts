import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  GymBroEngine,
  analyzeAnthropometry,
  createInitialRirCalibration,
  estimate1RM,
  estimateVelocityLossPct,
  evaluateReadiness,
  evaluateSet,
  parseNotepadLine,
  recommendNextSet,
  type UserProfile,
} from '../engine/index.ts';

const AVG_PROFILE: UserProfile = {
  id: 'test-avg',
  goal: 'hypertrophy',
  experience: 'intermediate',
  anthropometry: {
    heightCm: 176,
    bodyMassKg: 76,
    torsoCm: 52,
    femurCm: 41.5,
    tibiaCm: 39.5,
    armSpanCm: 176,
    ankleDorsiflexionDeg: 38,
  },
  loadIncrementKg: 2.5,
};

describe('Pillar 4: Readiness Modulator (Sleep, AM/PM & HRV)', () => {
  it('returns neutral readiness under normal sleep (>6h)', () => {
    const out = evaluateReadiness({
      sleepHours: 7.5,
      hoursAwake: 8,
      sessionTimeOfDay: 'PM',
    });
    assert.equal(out.strengthMultiplier, 1);
    assert.equal(out.enduranceMultiplier, 1);
    assert.equal(out.targetRirShift, 0);
    assert.ok(out.readinessScore >= 85);
  });

  it('penalizes PM sleep-deprived sessions much more than AM sessions (Craven et al. 2022)', () => {
    const am = evaluateReadiness({
      sleepHours: 4.5,
      hoursAwake: 3,
      sessionTimeOfDay: 'AM',
      sleepLossPattern: 'late_restriction',
    });
    const pm = evaluateReadiness({
      sleepHours: 4.5,
      hoursAwake: 14,
      sessionTimeOfDay: 'PM',
      sleepLossPattern: 'late_restriction',
    });

    assert.ok(pm.strengthMultiplier < am.strengthMultiplier);
    assert.ok(pm.enduranceMultiplier < am.enduranceMultiplier);
    // Strength-endurance takes a steeper hit than maximal strength
    assert.ok(pm.enduranceMultiplier < pm.strengthMultiplier);
    assert.ok(pm.targetRirShift >= 1.0);
  });

  it('down-weights HRV recordings shorter than 3 minutes (Bourdillon et al. 2017)', () => {
    const shortWin = evaluateReadiness({
      sleepHours: 7.5,
      hoursAwake: 6,
      sessionTimeOfDay: 'AM',
      morningRmssdMs: 32, // strongly suppressed vs baseline ln(60) ~= 4.09
      rmssdWindowMinutes: 1.0,
      baselineLnRmssdMean: Math.log(60),
      baselineLnRmssdSd: 0.15,
    });
    const validWin = evaluateReadiness({
      sleepHours: 7.5,
      hoursAwake: 6,
      sessionTimeOfDay: 'AM',
      morningRmssdMs: 32,
      rmssdWindowMinutes: 3.5,
      baselineLnRmssdMean: Math.log(60),
      baselineLnRmssdSd: 0.15,
    });

    assert.equal(shortWin.components.hrvTrusted, false);
    assert.equal(validWin.components.hrvTrusted, true);
    assert.ok(Math.abs(validWin.components.hrvModifier) > Math.abs(shortWin.components.hrvModifier));
  });
});

describe('Pillar 3: 2D Anthropometric Lever Surrogate', () => {
  it('recommends wide stance, low-bar squat, and sumo deadlift for long-femur / short-arm lifter', () => {
    const profile = analyzeAnthropometry({
      heightCm: 183,
      bodyMassKg: 82,
      torsoCm: 48,
      femurCm: 46, // trunk/thigh = 1.04 (very long femur)
      tibiaCm: 39, // thigh/shank = 1.18
      armSpanCm: 177, // ape index = 0.967
      ankleDorsiflexionDeg: 30,
    });

    assert.equal(profile.squat.recommendedStance, 'wide');
    assert.equal(profile.squat.recommendedBarPlacement, 'low_bar');
    assert.equal(profile.squat.ankleMobilityLimited, true);
    assert.equal(profile.deadlift.recommendedStyle, 'sumo');
    assert.ok(profile.deadlift.sumoLumbarLeverFactor < profile.deadlift.conventionalLumbarLeverFactor);
  });

  it('recommends upright high-bar squat and conventional deadlift for long-torso / long-arm lifter', () => {
    const profile = analyzeAnthropometry({
      heightCm: 175,
      bodyMassKg: 75,
      torsoCm: 56,
      femurCm: 39, // trunk/thigh = 1.44
      tibiaCm: 40, // thigh/shank = 0.975
      armSpanCm: 184, // ape index = 1.05
      ankleDorsiflexionDeg: 42,
    });

    assert.equal(profile.squat.recommendedStance, 'narrow');
    assert.equal(profile.squat.recommendedBarPlacement, 'high_bar');
    assert.equal(profile.squat.ankleMobilityLimited, false);
    assert.equal(profile.deadlift.recommendedStyle, 'conventional');
  });
});

describe('Pillar 1: Calibrated RIR, Velocity Loss & Next-Set Auto-Regulation', () => {
  it('maps 50% of max reps to ~20% velocity loss (Jukic et al. 2023 squat benchmark)', () => {
    const vlHalf = estimateVelocityLossPct(5, 5); // 5 of 10 possible reps
    const vlFail = estimateVelocityLossPct(10, 0); // 10 of 10 reps
    assert.ok(vlHalf >= 18 && vlHalf <= 22, `Expected ~20% VL, got ${vlHalf}`);
    assert.ok(vlFail >= 42 && vlFail <= 48, `Expected ~45% VL, got ${vlFail}`);
  });

  it('corrects novice RIR underprediction bias and updates via Bayesian anchor', () => {
    const cal0 = createInitialRirCalibration('novice');
    assert.ok(cal0.biasMeanReps >= 2.0);

    // Novice reports RIR 2 -> calibrated RIR should be higher (~4.5)
    const { evaluated: s1 } = evaluateSet(
      { exerciseId: 'back_squat', loadKg: 80, reps: 6, rir: 2 },
      cal0,
    );
    assert.ok(s1.calibratedRir > s1.reportedRir + 1.5);

    // Now simulate objective VBT measurement showing user actually had ~2.1 RIR (accurate!)
    const { updatedCalibration: cal1 } = evaluateSet(
      { exerciseId: 'back_squat', loadKg: 80, reps: 6, rir: 2, measuredVelocityLoss: 0.32 },
      cal0,
    );
    assert.ok(cal1.biasMeanReps < cal0.biasMeanReps);
    assert.ok(cal1.biasVariance < cal0.biasVariance);
  });

  it('triggers stop_exercise when intra-session neuromuscular drop exceeds threshold', () => {
    const readiness = evaluateReadiness({ sleepHours: 8, hoursAwake: 5, sessionTimeOfDay: 'AM' });
    const cal = createInitialRirCalibration('advanced');
    const set1 = evaluateSet({ exerciseId: 'back_squat', loadKg: 120, reps: 8, rir: 2 }, cal).evaluated;
    // Set 3 suffers heavy neuromuscular fatigue: same load, only 4 reps at RIR 1 (~14% e1RM drop)
    const set3 = evaluateSet({ exerciseId: 'back_squat', loadKg: 120, reps: 4, rir: 1 }, cal).evaluated;

    const rec = recommendNextSet([set1, set3], 'hypertrophy', readiness, 2.5);
    assert.equal(rec.action, 'stop_exercise');
    assert.ok(rec.intraSessionFatiguePct >= 11.5);
    assert.ok(estimate1RM(120, 10) > estimate1RM(120, 5));
  });

  it('distinguishes underpredicting novice vs accurate lifter on AMRAP failure sets', () => {
    const noviceUnder = new GymBroEngine({ ...AVG_PROFILE, id: 'nov-under', experience: 'novice' });
    const noviceAccurate = new GymBroEngine({ ...AVG_PROFILE, id: 'nov-acc', experience: 'novice' });

    // Both report 70kg x 8 @8 (raw e1RM predicts ~8.6 reps at 72.5kg)
    noviceUnder.logNotepadLine('squat 70kg x 8 @8');
    noviceAccurate.logNotepadLine('squat 70kg x 8 @8');

    // Underpredictor bangs out 11 reps to failure -> confirms ~+2.4 rep underprediction bias
    noviceUnder.logNotepadLine('72.5kg x 11 @10 amrap');
    // Accurate lifter fails right around predicted 9 reps -> bias shrinks sharply toward ~0
    noviceAccurate.logNotepadLine('72.5kg x 9 @10 amrap');

    const biasUnder = noviceUnder.getState().rirCalibration.biasMeanReps;
    const biasAcc = noviceAccurate.getState().rirCalibration.biasMeanReps;
    assert.ok(biasUnder > 2.0, `Expected confirmed underprediction bias >2.0, got ${biasUnder}`);
    assert.ok(biasAcc < 1.2, `Expected accurate lifter bias to shrink <1.2, got ${biasAcc}`);
  });
});

describe('Pillar 2 + Coupled Engine: Tendon Imbalance & Notepad Logging', () => {
  it('parses natural notepad shorthand including lb conversion and tempo', () => {
    const p1 = parseNotepadLine('squat 100kg x 6 @8');
    assert.equal(p1.ok, true);
    if (p1.ok) {
      assert.equal(p1.set.exerciseId, 'back_squat');
      assert.equal(p1.set.loadKg, 100);
      assert.equal(p1.set.reps, 6);
      assert.equal(p1.set.rpe, 8);
    }

    const p2 = parseNotepadLine('rdl 225lb x 8 rir 2 3s');
    assert.equal(p2.ok, true);
    if (p2.ok) {
      assert.equal(p2.set.exerciseId, 'romanian_deadlift');
      assert.ok(Math.abs(p2.set.loadKg - 102.06) < 0.2);
      assert.equal(p2.set.rir, 2);
      assert.equal(p2.set.tensionSecondsPerRep, 3);
    }
  });

  it('flags silent patellar tendon imbalance after weeks of ballistic/light loading vs heavy slow loading', () => {
    const ballisticEngine = new GymBroEngine({ ...AVG_PROFILE, id: 'ballistic', experience: 'advanced' });
    const heavySlowEngine = new GymBroEngine({ ...AVG_PROFILE, id: 'heavy-slow', experience: 'advanced' });

    // Establish baseline squat e1RM (~150 kg) on Day 0
    ballisticEngine.logSet({ exerciseId: 'back_squat', loadKg: 120, reps: 5, rir: 2 });
    heavySlowEngine.logSet({ exerciseId: 'back_squat', loadKg: 120, reps: 5, rir: 2 });

    // Simulate 5 weeks (35 days), training 3x/week
    for (let day = 1; day <= 35; day++) {
      ballisticEngine.startDay(day, { sleepHours: 8, hoursAwake: 5, sessionTimeOfDay: 'AM' });
      heavySlowEngine.startDay(day, { sleepHours: 8, hoursAwake: 5, sessionTimeOfDay: 'AM' });

      if (day % 2 === 0) {
        // Ballistic/light lifter: high-volume light squats (<60% 1RM) + plyometric jump squats
        for (let s = 0; s < 4; s++) {
          ballisticEngine.logSet({ exerciseId: 'back_squat', loadKg: 80, reps: 15, rir: 1, tensionSecondsPerRep: 1.2 });
          ballisticEngine.logSet({ exerciseId: 'jump_squat', loadKg: 40, reps: 8, rir: 3 });
        }

        // Heavy-slow lifter: heavy >80% 1RM controlled 3s squats
        for (let s = 0; s < 4; s++) {
          heavySlowEngine.logSet({ exerciseId: 'back_squat', loadKg: 125, reps: 5, rir: 2, tensionSecondsPerRep: 3.0 });
        }
      }
    }
    ballisticEngine.endDay();
    heavySlowEngine.endDay();

    const patellarBallistic = ballisticEngine.getState().tissues.patellar_tendon;
    const patellarHeavySlow = heavySlowEngine.getState().tissues.patellar_tendon;

    assert.ok(
      patellarBallistic.imbalanceIndex > patellarHeavySlow.imbalanceIndex + 0.35,
      `Expected ballistic imbalance (${patellarBallistic.imbalanceIndex}) >> heavy-slow (${patellarHeavySlow.imbalanceIndex})`,
    );
    assert.notEqual(patellarBallistic.riskLevel, 'low');
    assert.ok(patellarBallistic.preventivePrescription?.includes('85-90% MVC'));
  });
});
