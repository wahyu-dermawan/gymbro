/**
 * Pillar 2: Muscle-Tendon Imbalance & Cumulative Joint Load Tracker
 *
 * Grounded in:
 * - Bohm, Mersmann & Arampatzis, 2015 (PMC4532714): Tendon stiffness adaptation strongly requires
 *   loading intensity > 70% MVC/1RM (SMD = 0.90 vs 0.04 below 70%, p < 0.00001) over >= 12 weeks.
 * - Mersmann, Bohm & Arampatzis, 2017 (PMC5717808): Muscle adapts in ~3-4 weeks while tendon lags;
 *   sustained high-strain (~3 s) contractions drive tendon adaptation, whereas ballistic/plyometric
 *   or light loads drive muscle-tendon imbalance & elevated strain risk.
 *   Preventive protocol: 5 sets x 4 reps @ 85-90% MVC with 3 s high-strain duration.
 * - von Arx et al., 2021 (PMC8599159): Peak lumbar loads increase caudally (highest at L5/S1) and
 *   faster lifting speeds elevate peak loads; spinal tolerances remain nuanced.
 */

import { BME_SYNTHESIS_PARAMS, JOURNAL_CONSTANTS } from './constants.ts';
import type {
  AnthropometryProfile,
  EquipmentProfile,
  EvaluatedSet,
  ExerciseDefinition,
  TissueSite,
  TissueSiteState,
} from './types.ts';

export const ALL_TISSUE_SITES: readonly TissueSite[] = [
  'patellar_tendon',
  'achilles_tendon',
  'lumbar_l4_s1',
  'rotator_cuff',
  'elbow_epicondyle',
] as const;

function emaAlpha(tauDays: number, daysElapsed: number): number {
  if (daysElapsed <= 0) return 0;
  return 1 - Math.exp(-daysElapsed / tauDays);
}

/**
 * Initialize all 5 tissue sites with a sensible baseline chronic conditioning level
 * (prevents cold-start division-by-zero false alarms during week 1).
 */
export function createInitialTissues(baselineLoad = 12): Record<TissueSite, TissueSiteState> {
  const result = {} as Record<TissueSite, TissueSiteState>;
  for (const site of ALL_TISSUE_SITES) {
    result[site] = {
      site,
      muscleDemandEma: baselineLoad,
      tendonAdaptationEma: baselineLoad,
      acuteLoadEma: baselineLoad,
      chronicLoadEma: baselineLoad,
      todayMechanicalLoad: 0,
      todayTendonStimulus: 0,
      todayMuscleDemand: 0,
      imbalanceIndex: 1.0,
      acwr: 1.0,
      riskLevel: 'low',
      alert: null,
      preventivePrescription: null,
    };
  }
  return result;
}

/**
 * Compute anthropometric lever scaling for a given exercise & tissue site (Pillar 3 -> Pillar 2 coupling).
 */
function getAnthropometricSiteMultiplier(
  exercise: ExerciseDefinition,
  site: TissueSite,
  anthro: AnthropometryProfile,
): number {
  if (exercise.anthropometrySensitivity === 'squat') {
    if (site === 'patellar_tendon') return anthro.squat.kneeLoadFactor;
    if (site === 'lumbar_l4_s1') return anthro.squat.lumbarLoadFactor;
    if (site === 'achilles_tendon') return anthro.squat.ankleMobilityLimited ? 1.12 : 1.0;
  } else if (exercise.anthropometrySensitivity === 'hinge') {
    if (site === 'lumbar_l4_s1') {
      return exercise.id === 'sumo_deadlift'
        ? anthro.deadlift.sumoLumbarLeverFactor
        : anthro.deadlift.conventionalLumbarLeverFactor;
    }
  }
  return 1.0;
}

/**
 * Accumulate one evaluated set's mechanical stress, muscle force demand, and tendon-stiffening stimulus
 * into today's tissue buckets.
 */
export function accumulateSetTissueLoad(
  tissues: Record<TissueSite, TissueSiteState>,
  evaluated: EvaluatedSet,
  exercise: ExerciseDefinition,
  anthro: AnthropometryProfile,
): Record<TissueSite, TissueSiteState> {
  const next: Record<TissueSite, TissueSiteState> = { ...tissues };
  const intensity = evaluated.intensityPct1RM;
  const reps = evaluated.input.reps;
  const tensionSec =
    evaluated.input.tensionSecondsPerRep ?? exercise.defaultTensionSecondsPerRep;

  // Bohm et al. (2015): Loading intensity > 70% MVC/1RM is decisive for tendon stiffness (SMD 0.90 vs 0.04)
  const tendonIntensityGate =
    intensity >= JOURNAL_CONSTANTS.TENDON_INTENSITY_THRESHOLD_PCT_1RM
      ? Math.min(1.25, 0.85 + (intensity - 0.7) * 1.5)
      : JOURNAL_CONSTANTS.TENDON_LOW_INTENSITY_EFFICIENCY;

  // Mersmann et al. (2017): ~3 s high-strain duration maximizes tendon mechanotransduction;
  // ballistic/plyometric (< 1s) stimulates muscle much more than tendon.
  const strainDurationFactor = exercise.isBallistic
    ? 0.35
    : Math.min(1.1, 0.45 + 0.65 * Math.min(tensionSec / JOURNAL_CONSTANTS.TENDON_OPTIMAL_STRAIN_SECONDS, 1.0));

  // von Arx et al. (2021): Faster execution increases peak inertial joint/lumbar loads
  const speedLoadMultiplier = exercise.isBallistic ? 1.2 : tensionSec < 1.5 ? 1.12 : 1.0;

  // Base set force-volume dose (normalized so a typical heavy working set ~ 6-10 units)
  const setMuscleForceDemand = (0.4 + 0.8 * intensity) * Math.sqrt(reps) * (1 + evaluated.effectiveStimulusScore * 0.4);
  const setMechanicalLoad = setMuscleForceDemand * speedLoadMultiplier * (1 + evaluated.fatigueCost * 0.25);
  const setTendonStiffeningStimulus =
    setMuscleForceDemand * tendonIntensityGate * strainDurationFactor;

  for (const site of ALL_TISSUE_SITES) {
    const weight = exercise.tissueWeights[site];
    if (!weight || weight <= 0) continue;

    const leverMult = getAnthropometricSiteMultiplier(exercise, site, anthro);
    const cur = tissues[site];

    next[site] = {
      ...cur,
      todayMuscleDemand: Number((cur.todayMuscleDemand + setMuscleForceDemand * weight * leverMult).toFixed(3)),
      todayMechanicalLoad: Number((cur.todayMechanicalLoad + setMechanicalLoad * weight * leverMult).toFixed(3)),
      todayTendonStimulus: Number(
        (cur.todayTendonStimulus + setTendonStiffeningStimulus * weight * leverMult).toFixed(3),
      ),
    };
  }

  return next;
}

function formatSiteName(site: TissueSite): string {
  switch (site) {
    case 'patellar_tendon':
      return 'Patellar tendon';
    case 'achilles_tendon':
      return 'Achilles tendon';
    case 'lumbar_l4_s1':
      return 'Lumbar spine (L4-S1)';
    case 'rotator_cuff':
      return 'Rotator cuff / shoulder';
    case 'elbow_epicondyle':
      return 'Elbow epicondyle';
  }
}

/**
 * Commit today's accumulated loads and advance the dual-timescale EMAs by `daysElapsed` (usually 1 day per rollover).
 * Computes Muscle-Tendon Imbalance Index and EWMA Acute:Chronic Workload Ratio (ACWR).
 */
export function advanceTissueDay(
  tissues: Record<TissueSite, TissueSiteState>,
  daysElapsed = 1,
  equipment: EquipmentProfile = 'full_gym',
): Record<TissueSite, TissueSiteState> {
  if (daysElapsed <= 0) return tissues;

  const tendonProtocol =
    equipment === 'bodyweight_home'
      ? '5 sets x 4 unilateral slow/isometric reps (e.g., Single-Leg Wall Sit / Split-Squat Hold or Single-Leg Calf Raise) with 3 s sustained high-strain hold (zero-machine Mersmann et al., 2017 adaptation)'
      : JOURNAL_CONSTANTS.TENDON_PREVENTIVE_PROTOCOL;

  const next = {} as Record<TissueSite, TissueSiteState>;

  for (const site of ALL_TISSUE_SITES) {
    const cur = tissues[site];

    // Step 1: Rollover the active day's load (1 day step)
    const aMuscle1 = emaAlpha(JOURNAL_CONSTANTS.MUSCLE_ADAPTATION_TAU_DAYS, 1);
    const aTendon1 = emaAlpha(JOURNAL_CONSTANTS.TENDON_ADAPTATION_TAU_DAYS, 1);
    const aAcute1 = emaAlpha(BME_SYNTHESIS_PARAMS.ACUTE_LOAD_TAU_DAYS, 1);
    const aChronic1 = emaAlpha(BME_SYNTHESIS_PARAMS.CHRONIC_LOAD_TAU_DAYS, 1);

    let muscleDemandEma =
      cur.muscleDemandEma + aMuscle1 * (cur.todayMuscleDemand - cur.muscleDemandEma);
    let tendonAdaptationEma =
      cur.tendonAdaptationEma + aTendon1 * (cur.todayTendonStimulus - cur.tendonAdaptationEma);
    let acuteLoadEma = cur.acuteLoadEma + aAcute1 * (cur.todayMechanicalLoad - cur.acuteLoadEma);
    let chronicLoadEma =
      cur.chronicLoadEma + aChronic1 * (cur.todayMechanicalLoad - cur.chronicLoadEma);

    // Step 2: Any additional rest days elapsed (zero load)
    const restDays = daysElapsed - 1;
    if (restDays > 0) {
      muscleDemandEma *= Math.exp(-restDays / JOURNAL_CONSTANTS.MUSCLE_ADAPTATION_TAU_DAYS);
      tendonAdaptationEma *= Math.exp(-restDays / JOURNAL_CONSTANTS.TENDON_ADAPTATION_TAU_DAYS);
      acuteLoadEma *= Math.exp(-restDays / BME_SYNTHESIS_PARAMS.ACUTE_LOAD_TAU_DAYS);
      chronicLoadEma *= Math.exp(-restDays / BME_SYNTHESIS_PARAMS.CHRONIC_LOAD_TAU_DAYS);
    }

    // Floor chronic baselines slightly so long rest doesn't trigger noisy 0/0 spikes
    const imbalanceIndex = Number(
      (muscleDemandEma / Math.max(tendonAdaptationEma, 3.0)).toFixed(3),
    );
    const acwr = Number((acuteLoadEma / Math.max(chronicLoadEma, 3.0)).toFixed(3));

    let riskLevel: 'low' | 'caution' | 'high' = 'low';
    let alert: string | null = null;
    let preventivePrescription: string | null = null;

    const siteLabel = formatSiteName(site);
    const isTendonSite = site !== 'lumbar_l4_s1';

    if (
      (isTendonSite && imbalanceIndex >= BME_SYNTHESIS_PARAMS.IMBALANCE_HIGH_THRESHOLD) ||
      acwr >= BME_SYNTHESIS_PARAMS.ACWR_HIGH_THRESHOLD
    ) {
      riskLevel = 'high';
      if (isTendonSite && imbalanceIndex >= BME_SYNTHESIS_PARAMS.IMBALANCE_HIGH_THRESHOLD) {
        alert = `${siteLabel}: High muscle-tendon imbalance (${imbalanceIndex}x) — muscle force demand is outpacing slow tendon stiffness adaptation.`;
        preventivePrescription = tendonProtocol;
      } else {
        alert = `${siteLabel}: High acute mechanical load spike (ACWR ${acwr}x) — deload volume or slow lifting tempo to trim peak joint loads.`;
        preventivePrescription =
          site === 'lumbar_l4_s1'
            ? 'Reduce axial loading volume 25-30% this week and use slower controlled tempo (von Arx et al., 2021).'
            : tendonProtocol;
      }
    } else if (
      (isTendonSite && imbalanceIndex >= BME_SYNTHESIS_PARAMS.IMBALANCE_CAUTION_THRESHOLD) ||
      acwr >= BME_SYNTHESIS_PARAMS.ACWR_CAUTION_THRESHOLD
    ) {
      riskLevel = 'caution';
      if (isTendonSite && imbalanceIndex >= BME_SYNTHESIS_PARAMS.IMBALANCE_CAUTION_THRESHOLD) {
        alert = `${siteLabel}: Tendon adaptation lagging muscle demand (${imbalanceIndex}x) — add heavy slow tension (>70% 1RM, 3s holds) before pushing peak loads further.`;
        preventivePrescription = tendonProtocol;
      } else {
        alert = `${siteLabel}: Elevated acute load ratio (ACWR ${acwr}x) — hold volume steady for 5-7 days.`;
      }
    }

    next[site] = {
      site,
      muscleDemandEma: Number(muscleDemandEma.toFixed(3)),
      tendonAdaptationEma: Number(tendonAdaptationEma.toFixed(3)),
      acuteLoadEma: Number(acuteLoadEma.toFixed(3)),
      chronicLoadEma: Number(chronicLoadEma.toFixed(3)),
      todayMechanicalLoad: 0,
      todayTendonStimulus: 0,
      todayMuscleDemand: 0,
      imbalanceIndex,
      acwr,
      riskLevel,
      alert,
      preventivePrescription,
    };
  }

  return next;
}
