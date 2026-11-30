/**
 * Pillar 3: 2D Rigid-Body Anthropometric Lever Surrogate & Exercise Variation Recommender
 *
 * Grounded in:
 * - Demers et al., 2018 (PMC6033510): higher trunk/thigh reduces ankle & knee ROM demand;
 *   higher thigh/shank (long femur) increases ankle & knee ROM demand -> wider stance helps.
 * - Kristiansen et al., 2021 (PMC8392107) & Murawa et al., 2020 (PMC7289144):
 *   low-bar increases hip moment & max load; safety-bar increases knee moment & upright torso.
 * - von Arx et al., 2021 (PMC8599159): lumbar compressive & shear distribution nuances across L4/L5-L5/S1.
 */

import { JOURNAL_CONSTANTS } from './constants.ts';
import type {
  AnthropometryInput,
  AnthropometryProfile,
  DeadliftStyle,
  SquatBarPlacement,
  SquatStance,
} from './types.ts';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

interface SquatMechanicsEstimate {
  trunkLeanDeg: number;
  hipMomentArmCm: number;
  kneeMomentArmCm: number;
  lumbarMomentArmCm: number;
  hipToKneeRatio: number;
}

/**
 * 2D sagittal static-equilibrium squat surrogate at parallel thigh depth (barbell centered over midfoot).
 *
 * Geometry:
 * - Knee horizontal travel forward of ankle: x_k = L_tibia * sin(theta_ankle)
 * - Effective sagittal femur projection (foreshortened by hip abduction / external rotation phi):
 *     L_f_eff = L_femur * cos(phi)
 * - Hip horizontal position posterior to midfoot (~center of pressure): x_h = max(4, L_f_eff - x_k)
 * - For barbell (mounted at L_bar along torso) to stay over midfoot (x_bar = 0):
 *     L_bar * sin(theta_trunk) = x_h  =>  theta_trunk = asin(x_h / L_bar)
 */
function solveSagittalSquat(
  torsoCm: number,
  femurCm: number,
  tibiaCm: number,
  ankleDeg: number,
  stance: SquatStance,
  bar: SquatBarPlacement,
): SquatMechanicsEstimate {
  const stanceAbductionDeg = stance === 'narrow' ? 10 : stance === 'medium' ? 22 : 34;
  const barTorsoFraction = bar === 'low_bar' ? 0.80 : bar === 'high_bar' ? 0.92 : 0.96;

  const usableAnkleDeg = clamp(ankleDeg, 18, 48);
  const kneeTravelCm = tibiaCm * Math.sin(degToRad(usableAnkleDeg));
  const effFemurCm = femurCm * Math.cos(degToRad(stanceAbductionDeg));

  // Midfoot is ~25% of foot length anterior to ankle; approximate ~5 cm offset
  const midfootOffsetCm = 5.0;
  const kneeMomentArmCm = Math.max(4, kneeTravelCm - midfootOffsetCm);
  const hipMomentArmCm = Math.max(6, effFemurCm - kneeMomentArmCm);

  const barHeightAlongTorsoCm = torsoCm * barTorsoFraction;
  const sinTrunk = clamp(hipMomentArmCm / Math.max(barHeightAlongTorsoCm, 1), 0.15, 0.92);
  const trunkLeanDeg = radToDeg(Math.asin(sinTrunk));

  // L5/S1 sagittal moment arm scales with horizontal distance from L5/S1 (~15% up torso) to bar line
  const lumbarMomentArmCm = Math.max(5, hipMomentArmCm * 0.85);
  const hipToKneeRatio = hipMomentArmCm / kneeMomentArmCm;

  return {
    trunkLeanDeg,
    hipMomentArmCm,
    kneeMomentArmCm,
    lumbarMomentArmCm,
    hipToKneeRatio,
  };
}

export type SquatFeel = 'forward_lean' | 'balanced' | 'upright';

/**
 * Zero-tape-measure anthropometry mapper: converts a 1-tap relatable gym question
 * ("How do regular squats feel for you?") into realistic segment proportions so
 * everyday users never have to touch a tape measure while still getting Pillar 3 smart swaps.
 */
export function anthropometryFromFeel(
  feel: SquatFeel,
  heightCm = 175,
  bodyMassKg = 75,
): AnthropometryInput {
  const h = clamp(heightCm, 140, 220);
  if (feel === 'forward_lean') {
    return {
      heightCm: h,
      torsoCm: Number((h * 0.27).toFixed(1)),
      femurCm: Number((h * 0.275).toFixed(1)),
      tibiaCm: Number((h * 0.215).toFixed(1)),
      armSpanCm: Number((h * 0.985).toFixed(1)),
      ankleDorsiflexionDeg: 32,
      bodyMassKg,
    };
  }
  if (feel === 'upright') {
    return {
      heightCm: h,
      torsoCm: Number((h * 0.325).toFixed(1)),
      femurCm: Number((h * 0.215).toFixed(1)),
      tibiaCm: Number((h * 0.23).toFixed(1)),
      armSpanCm: Number((h * 1.02).toFixed(1)),
      ankleDorsiflexionDeg: 42,
      bodyMassKg,
    };
  }
  return {
    heightCm: h,
    torsoCm: Number((h * 0.295).toFixed(1)),
    femurCm: Number((h * 0.235).toFixed(1)),
    tibiaCm: Number((h * 0.222).toFixed(1)),
    armSpanCm: h,
    ankleDorsiflexionDeg: 38,
    bodyMassKg,
  };
}

export interface SquatPose {
  tibiaCm: number;
  torsoCm: number;
  usableAnkleDeg: number;
  kneeMomentArmCm: number;
  hipMomentArmCm: number;
  trunkLeanDeg: number;
  barTorsoFraction: number;
  stance: SquatStance;
  barPlacement: SquatBarPlacement;
  hipToKneeRatio: number;
}

/**
 * Returns deterministic 2D sagittal squat geometry for optional "Science / Engineering View"
 * overlays so UI components never duplicate biomechanical equations.
 */
export function getSquatPose(input: AnthropometryInput): SquatPose {
  const profile = analyzeAnthropometry(input);
  const ankleDeg = input.ankleDorsiflexionDeg ?? 38;
  const usableAnkleDeg = clamp(ankleDeg, 18, 48);
  const chosen = solveSagittalSquat(
    input.torsoCm,
    input.femurCm,
    input.tibiaCm,
    ankleDeg,
    profile.squat.recommendedStance,
    profile.squat.recommendedBarPlacement,
  );
  const barTorsoFraction =
    profile.squat.recommendedBarPlacement === 'low_bar'
      ? 0.8
      : profile.squat.recommendedBarPlacement === 'high_bar'
        ? 0.92
        : 0.96;

  return {
    tibiaCm: input.tibiaCm,
    torsoCm: input.torsoCm,
    usableAnkleDeg,
    kneeMomentArmCm: Number(chosen.kneeMomentArmCm.toFixed(1)),
    hipMomentArmCm: Number(chosen.hipMomentArmCm.toFixed(1)),
    trunkLeanDeg: Number(chosen.trunkLeanDeg.toFixed(1)),
    barTorsoFraction,
    stance: profile.squat.recommendedStance,
    barPlacement: profile.squat.recommendedBarPlacement,
    hipToKneeRatio: Number(chosen.hipToKneeRatio.toFixed(2)),
  };
}

export function analyzeAnthropometry(input: AnthropometryInput): AnthropometryProfile {
  const armSpanCm = input.armSpanCm ?? input.heightCm;
  const ankleDeg = input.ankleDorsiflexionDeg ?? 38;

  const trunkToThigh = input.torsoCm / input.femurCm;
  const thighToShank = input.femurCm / input.tibiaCm;
  const apeIndex = armSpanCm / input.heightCm;

  // Baseline reference lifter (average proportions, medium stance, high-bar)
  const refSquat = solveSagittalSquat(52, 41.6, 39.6, 38.5, 'medium', 'high_bar');

  // Required ankle dorsiflexion increases when femur is relatively long (higher thigh/shank, lower trunk/thigh)
  const requiredAnkleDorsiflexionDeg = clamp(
    JOURNAL_CONSTANTS.REF_SQUAT_ANKLE_DORSIFLEXION_DEG +
      (thighToShank - JOURNAL_CONSTANTS.REF_THIGH_TO_SHANK_RATIO) * 18 -
      (trunkToThigh - JOURNAL_CONSTANTS.REF_TRUNK_TO_THIGH_RATIO) * 12,
    26,
    48,
  );
  const ankleMobilityLimited = ankleDeg < requiredAnkleDorsiflexionDeg - 3;

  // Recommend stance width (Demers et al., 2018)
  const squatRationale: string[] = [];
  let recommendedStance: SquatStance = 'medium';

  if (ankleMobilityLimited || thighToShank > 1.12 || trunkToThigh < 1.15) {
    recommendedStance = 'wide';
    squatRationale.push(
      `Long femur / tighter ankle geometry (trunk/thigh ${trunkToThigh.toFixed(2)}, thigh/shank ${thighToShank.toFixed(2)}, ankle ${ankleDeg}°): wider stance foreshortens sagittal femur lever and lowers dorsiflexion demand.`,
    );
  } else if (trunkToThigh > 1.35 && !ankleMobilityLimited) {
    recommendedStance = 'narrow';
    squatRationale.push(
      `Longer torso relative to femur (trunk/thigh ${trunkToThigh.toFixed(2)}): narrower/medium stance allows an upright torso with strong quad leverage.`,
    );
  } else {
    squatRationale.push(
      `Balanced segment ratios (trunk/thigh ${trunkToThigh.toFixed(2)}, thigh/shank ${thighToShank.toFixed(2)}): shoulder-to-medium stance balances hip and knee moments.`,
    );
  }

  // Recommend bar placement (Kristiansen et al., 2021; Murawa et al., 2020)
  const highBarEst = solveSagittalSquat(
    input.torsoCm,
    input.femurCm,
    input.tibiaCm,
    ankleDeg,
    recommendedStance,
    'high_bar',
  );

  let recommendedBarPlacement: SquatBarPlacement = 'high_bar';
  if (highBarEst.trunkLeanDeg > 42 || trunkToThigh < 1.15) {
    recommendedBarPlacement = 'low_bar';
    squatRationale.push(
      `High-bar forces steep forward lean (~${highBarEst.trunkLeanDeg.toFixed(0)}°); low-bar lowers bar lever arm on L5/S1 and aligns naturally with your hip-dominant geometry (or use safety-bar/heel elevation if targeting quads).`,
    );
  } else if (ankleMobilityLimited) {
    recommendedBarPlacement = 'safety_bar';
    squatRationale.push(
      `Limited ankle dorsiflexion (${ankleDeg}° vs ~${requiredAnkleDorsiflexionDeg.toFixed(0)}° needed): safety-bar (or heel-elevated high-bar) keeps torso more upright and boosts knee extensor / glute contribution.`,
    );
  } else {
    squatRationale.push(
      `High-bar keeps trunk lean moderate (~${highBarEst.trunkLeanDeg.toFixed(0)}°) with balanced knee and hip torque.`,
    );
  }

  const chosenSquat = solveSagittalSquat(
    input.torsoCm,
    input.femurCm,
    input.tibiaCm,
    ankleDeg,
    recommendedStance,
    recommendedBarPlacement,
  );

  const kneeLoadFactor = clamp(chosenSquat.kneeMomentArmCm / refSquat.kneeMomentArmCm, 0.75, 1.35);
  const hipLoadFactor = clamp(chosenSquat.hipMomentArmCm / refSquat.hipMomentArmCm, 0.75, 1.35);
  const lumbarLoadFactor = clamp(
    chosenSquat.lumbarMomentArmCm / refSquat.lumbarMomentArmCm,
    0.75,
    1.40,
  );

  // Deadlift lever surrogate (Conventional vs. Sumo vs. Trap Bar)
  // Longer arms reduce required hip drop & trunk angle; longer femurs/shorter arms lengthen L5/S1 moment arm in conventional
  const conventionalLumbarLeverFactor = clamp(
    1.0 +
      (JOURNAL_CONSTANTS.REF_APE_INDEX - apeIndex) * 2.2 +
      (JOURNAL_CONSTANTS.REF_TRUNK_TO_THIGH_RATIO - trunkToThigh) * 0.45,
    0.78,
    1.35,
  );
  // Sumo stance abducts femurs (~35 deg), shortening sagittal hip-to-bar lever arm
  const sumoLumbarLeverFactor = clamp(conventionalLumbarLeverFactor * 0.86, 0.72, 1.22);

  const deadliftRationale: string[] = [];
  let recommendedStyle: DeadliftStyle = 'conventional';

  if (apeIndex >= 1.02 && trunkToThigh >= 1.15) {
    recommendedStyle = 'conventional';
    deadliftRationale.push(
      `Longer arm reach (ape index ${apeIndex.toFixed(2)}) gives a higher starting hip/torso angle and favorable conventional deadlift leverage.`,
    );
  } else if (apeIndex < 0.99 || trunkToThigh < 1.15) {
    recommendedStyle = 'sumo';
    deadliftRationale.push(
      `Shorter relative reach (ape index ${apeIndex.toFixed(2)}) or longer femurs (trunk/thigh ${trunkToThigh.toFixed(2)}): sumo stance shortens horizontal hip-to-bar lever arm (~${Math.round((1 - sumoLumbarLeverFactor / conventionalLumbarLeverFactor) * 100)}% lower sagittal lumbar moment arm).`,
    );
  } else {
    deadliftRationale.push(
      `Balanced reach (ape index ${apeIndex.toFixed(2)}): conventional and sumo are both mechanically viable; trap bar offers an even lower sagittal lumbar moment arm if prioritizing quad/hypertrophy volume.`,
    );
  }

  return {
    ratios: {
      trunkToThigh: Number(trunkToThigh.toFixed(3)),
      thighToShank: Number(thighToShank.toFixed(3)),
      apeIndex: Number(apeIndex.toFixed(3)),
    },
    squat: {
      recommendedStance,
      recommendedBarPlacement,
      estimatedTrunkLeanDeg: Number(chosenSquat.trunkLeanDeg.toFixed(1)),
      requiredAnkleDorsiflexionDeg: Number(requiredAnkleDorsiflexionDeg.toFixed(1)),
      ankleMobilityLimited,
      hipToKneeMomentRatio: Number(chosenSquat.hipToKneeRatio.toFixed(2)),
      kneeLoadFactor: Number(kneeLoadFactor.toFixed(3)),
      hipLoadFactor: Number(hipLoadFactor.toFixed(3)),
      lumbarLoadFactor: Number(lumbarLoadFactor.toFixed(3)),
      rationale: squatRationale,
    },
    deadlift: {
      recommendedStyle,
      conventionalLumbarLeverFactor: Number(conventionalLumbarLeverFactor.toFixed(3)),
      sumoLumbarLeverFactor: Number(sumoLumbarLeverFactor.toFixed(3)),
      rationale: deadliftRationale,
    },
  };
}
