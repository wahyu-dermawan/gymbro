import { useMemo, useRef, useState, type FormEvent } from 'react';

import type { SquatFeel } from '../../engine/pillar3_anthropometry.ts';
import type { AnthropometryInput, BodyGoal, EquipmentProfile } from '../../engine/types.ts';
import {
  EQUIPMENT_OPTIONS,
  GOAL_CARD_META,
  MUSCLE_LABELS,
  SQUAT_FEEL_OPTIONS,
  buildBlueprint,
  formatCopyPlanText,
  type BlueprintResult,
} from '../blueprintLogic.ts';
import { downloadBlueprintPosterPng } from '../exportPosterPng.ts';
import { MuscleMap } from './MuscleMap.tsx';

type UnitMode = 'cm' | 'in';
type TrackerId = 'strong' | 'hevy' | 'notes_sheets' | 'rp' | 'none';

interface ExactMeasurements {
  heightCm: string;
  torsoCm: string;
  femurCm: string;
  tibiaCm: string;
  armSpanCm: string;
  ankleDeg: number;
}

const CM_PER_INCH = 2.54;

const DEFAULT_EXACT: ExactMeasurements = {
  heightCm: '178',
  torsoCm: '52',
  femurCm: '42',
  tibiaCm: '40',
  armSpanCm: '178',
  ankleDeg: 38,
};

const ANKLE_CHIPS: ReadonlyArray<{ label: string; deg: number }> = [
  { label: 'Tight (30°)', deg: 30 },
  { label: 'Average (38°)', deg: 38 },
  { label: 'Mobile (44°)', deg: 44 },
];

const TRACKER_CHIPS: ReadonlyArray<{ id: TrackerId; label: string }> = [
  { id: 'strong', label: 'Strong' },
  { id: 'hevy', label: 'Hevy' },
  { id: 'notes_sheets', label: 'Apple Notes / Sheets' },
  { id: 'rp', label: 'RP Hypertrophy' },
  { id: 'none', label: 'Other / None' },
];

const NON_MEDICAL_DISCLAIMER =
  'GymBro is a general wellness and biomechanical load-estimation tool for training optimization—not a medical device. Outputs are mathematical estimates based on published exercise science and do not constitute medical advice, diagnosis, treatment, or injury prevention. If you experience pain or suspect an injury, consult a qualified healthcare professional.';

const ICON_CHECK = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ICON_DOWNLOAD = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 2.5V10M8 10L5 7M8 10L11 7M3 13H13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ICON_COPY = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10.5 5.5V3.5C10.5 2.95 10.05 2.5 9.5 2.5H3.5C2.95 2.5 2.5 2.95 2.5 3.5V9.5C2.5 10.05 2.95 10.5 3.5 10.5H5.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const ICON_SWAP = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3 5.5H13M13 5.5L10.5 3M13 5.5L10.5 8M13 10.5H3M3 10.5L5.5 8M3 10.5L5.5 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ICON_SHIELD = (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 2L13 4.2V8.1C13 11.1 10.9 13.4 8 14.3C5.1 13.4 3 11.1 3 8.1V4.2L8 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const ICON_CHEVRON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M4.5 6L8 9.5L11.5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function parseUnitValueToCm(raw: string, unit: UnitMode): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return Number.NaN;
  return unit === 'in' ? num * CM_PER_INCH : num;
}

function formatCmForUnit(cmVal: string, unit: UnitMode): string {
  const num = Number(cmVal);
  if (!Number.isFinite(num)) return '';
  return unit === 'in' ? (num / CM_PER_INCH).toFixed(1) : String(Math.round(num * 10) / 10);
}

function validateExactInput(
  values: ExactMeasurements,
  unit: UnitMode,
): { input: AnthropometryInput | null; errors: Partial<Record<keyof ExactMeasurements, string>> } {
  const heightCm = parseUnitValueToCm(values.heightCm, unit);
  const torsoCm = parseUnitValueToCm(values.torsoCm, unit);
  const femurCm = parseUnitValueToCm(values.femurCm, unit);
  const tibiaCm = parseUnitValueToCm(values.tibiaCm, unit);
  const armSpanCm = values.armSpanCm.trim() === '' ? heightCm : parseUnitValueToCm(values.armSpanCm, unit);

  const errors: Partial<Record<keyof ExactMeasurements, string>> = {};
  if (!Number.isFinite(heightCm) || heightCm < 140 || heightCm > 220) {
    errors.heightCm = 'Enter a height between 140 and 220 cm (55 to 87 in).';
  }
  if (!Number.isFinite(torsoCm) || torsoCm < 35 || torsoCm > 75) {
    errors.torsoCm = 'Enter a torso length between 35 and 75 cm (14 to 30 in).';
  }
  if (!Number.isFinite(femurCm) || femurCm < 30 || femurCm > 65) {
    errors.femurCm = 'Enter a femur length between 30 and 65 cm (12 to 26 in).';
  }
  if (!Number.isFinite(tibiaCm) || tibiaCm < 28 || tibiaCm > 60) {
    errors.tibiaCm = 'Enter a tibia length between 28 and 60 cm (11 to 24 in).';
  }
  if (!Number.isFinite(armSpanCm) || armSpanCm < 135 || armSpanCm > 235) {
    errors.armSpanCm = 'Enter an arm span between 135 and 235 cm (53 to 93 in).';
  }

  if (Object.keys(errors).length > 0) {
    return { input: null, errors };
  }

  return {
    input: {
      heightCm: Number(heightCm.toFixed(1)),
      bodyMassKg: 75,
      torsoCm: Number(torsoCm.toFixed(1)),
      femurCm: Number(femurCm.toFixed(1)),
      tibiaCm: Number(tibiaCm.toFixed(1)),
      armSpanCm: Number(armSpanCm.toFixed(1)),
      ankleDorsiflexionDeg: values.ankleDeg,
    },
    errors,
  };
}

function getUtmParams(): { utmSource?: string; utmMedium?: string; utmCampaign?: string } {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source') ?? undefined;
  const utmMedium = params.get('utm_medium') ?? undefined;
  const utmCampaign = params.get('utm_campaign') ?? undefined;
  return { utmSource, utmMedium, utmCampaign };
}

interface WaitlistSectionProps {
  blueprint: BlueprintResult;
  squatFeel: SquatFeel;
  usedExactProportions: boolean;
}

function WaitlistSection({ blueprint, squatFeel, usedExactProportions }: WaitlistSectionProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedEmail, setSavedEmail] = useState('');
  const [selectedTracker, setSelectedTracker] = useState<TrackerId | null>(null);
  const [trackerSaved, setTrackerSaved] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMsg('Enter a valid email address (for example, alex@gmail.com).');
      return;
    }

    setStatus('submitting');
    setErrorMsg(null);
    const utm = getUtmParams();

    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          bodyGoal: blueprint.bodyGoal,
          equipment: blueprint.equipment,
          squatFeel,
          hipToKneeMomentRatio: blueprint.anthropometry.squat.hipToKneeMomentRatio,
          usedExactProportions,
          ...utm,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string; email?: string };
      if (!res.ok || !json.ok) {
        setStatus('error');
        setErrorMsg(
          json.error ?? 'Could not save right now. Your email is still in the box; try again in a moment.',
        );
        return;
      }

      setSavedEmail(json.email ?? trimmed);
      setStatus('submitted');
    } catch {
      setStatus('error');
      setErrorMsg('Could not save right now. Your email is still in the box; try again in a moment.');
    }
  }

  async function handleTrackerClick(tracker: TrackerId) {
    setSelectedTracker(tracker);
    try {
      await fetch('/api/waitlist/tracker', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: savedEmail, currentTracker: tracker }),
      });
      setTrackerSaved(true);
    } catch {
      setTrackerSaved(true);
    }
  }

  return (
    <section
      id="waitlist"
      aria-labelledby="waitlist-heading"
      className="rounded-2xl border border-[#E4E2DC] bg-[#F2F1EC] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular rounded-full border border-[#E4E2DC] bg-white px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#B4471A] uppercase">
          Founding Beta · 100 Seats
        </span>
        <span className="font-mono-tabular text-[11px] font-medium tracking-[0.04em] text-[#5F5D57] uppercase">
          $29/yr or $49 lifetime
        </span>
      </div>

      {status === 'submitted' ? (
        <div className="mt-4 space-y-4">
          <div>
            <h3 id="waitlist-heading" className="text-xl font-semibold tracking-tight text-[#141413]">
              You are on the Founding Beta list.
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-[#5F5D57]">
              We saved your <strong className="font-semibold text-[#141413]">{blueprint.goalShortTitle}</strong> and{' '}
              <strong className="font-semibold text-[#141413]">{blueprint.equipmentLabel}</strong> profile for{' '}
              <span className="font-mono-tabular text-[#141413]">{savedEmail}</span>. Watch your inbox for your Closed
              Alpha invite.
            </p>
          </div>

          <div className="rounded-xl border border-[#E4E2DC] bg-white p-4">
            <p className="text-xs font-medium text-[#141413]">
              Optional: what do you log workouts with today? (Helps us prioritize 1-click CSV import)
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {TRACKER_CHIPS.map((chip) => {
                const active = selectedTracker === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleTrackerClick(chip.id)}
                    className={`min-h-11 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#141413] bg-[#141413] text-white'
                        : 'border-[#E4E2DC] bg-[#F7F6F2] text-[#141413] hover:bg-[#E4E2DC]/60'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
            {trackerSaved ? (
              <p className="mt-2.5 text-xs font-medium text-[#2F7D4F]">Got it. Saved to your invite profile.</p>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div>
            <h3 id="waitlist-heading" className="text-xl font-semibold tracking-tight text-[#141413]">
              Save your Blueprint &amp; join the 5-second Workout Notepad Beta
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5F5D57]">
              Type sets like Apple Notes (<span className="font-mono-tabular text-[#141413]">squat 100kg x 6 @8</span>{' '}
              or <span className="font-mono-tabular text-[#141413]">pushup x 18 @8</span>) in under 5 seconds. GymBro
              fills your weekly muscle bars, guides next-set weights, and triggers 20-Minute Rescue Mode on low-sleep
              days.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
            <label htmlFor="waitlist-email" className="block text-xs font-semibold tracking-[0.04em] text-[#141413] uppercase">
              Email address
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="waitlist-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'error') {
                    setStatus('idle');
                    setErrorMsg(null);
                  }
                }}
                placeholder="you@example.com"
                aria-invalid={status === 'error'}
                aria-describedby={errorMsg ? 'waitlist-error' : 'waitlist-trust'}
                className="min-h-11 flex-1 rounded-lg border border-[#E4E2DC] bg-white px-3.5 text-sm text-[#141413] placeholder:text-[#5F5D57]/70 focus:border-[#141413] focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="min-h-11 shrink-0 rounded-lg bg-[#141413] px-5 text-sm font-medium text-white transition-colors hover:bg-[#2a2a28] disabled:opacity-60"
              >
                {status === 'submitting' ? 'Saving your profile...' : 'Save My Profile & Join Beta'}
              </button>
            </div>
            {errorMsg ? (
              <p id="waitlist-error" role="alert" className="text-xs font-medium text-[#B4471A]">
                {errorMsg}
              </p>
            ) : null}
            <p id="waitlist-trust" className="text-xs text-[#5F5D57]">
              No credit card required. Includes 14-day full Pro trial in Closed Alpha and first claim on 100 Founding
              seats.
            </p>
          </form>
        </div>
      )}
    </section>
  );
}

interface ScienceDetailsDrawerProps {
  blueprint: BlueprintResult;
}

function ScienceDetailsDrawer({ blueprint }: ScienceDetailsDrawerProps) {
  const [open, setOpen] = useState(false);
  const { anthropometry, squatPose } = blueprint;
  const ratioTag =
    anthropometry.squat.hipToKneeMomentRatio >= 1.2
      ? 'Hip-biased'
      : anthropometry.squat.hipToKneeMomentRatio <= 0.92
        ? 'Quad-biased'
        : 'Balanced';

  return (
    <section className="rounded-2xl border border-[#E4E2DC] bg-white">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-12 w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
      >
        <div>
          <span className="font-mono-tabular block text-[11px] font-semibold tracking-[0.06em] text-[#5F5D57] uppercase">
            Optional · Under the Hood
          </span>
          <span className="text-sm font-semibold text-[#141413]">
            Science &amp; 2D Lever Details ({blueprint.archetype.label})
          </span>
        </div>
        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E2DC] bg-[#F7F6F2] text-[#141413] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        >
          {ICON_CHEVRON}
        </span>
      </button>

      {open ? (
        <div className="space-y-4 border-t border-[#E4E2DC] px-5 py-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] p-3">
              <div className="font-mono-tabular text-[11px] font-medium text-[#5F5D57] uppercase">
                Hip:Knee Ratio
              </div>
              <div className="font-mono-tabular mt-1 text-lg font-semibold text-[#141413]">
                {anthropometry.squat.hipToKneeMomentRatio.toFixed(2)}×
              </div>
              <div className="text-xs text-[#5F5D57]">{ratioTag}</div>
            </div>

            <div className="rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] p-3">
              <div className="font-mono-tabular text-[11px] font-medium text-[#5F5D57] uppercase">
                Trunk Lean
              </div>
              <div className="font-mono-tabular mt-1 text-lg font-semibold text-[#141413]">
                {anthropometry.squat.estimatedTrunkLeanDeg.toFixed(1)}°
              </div>
              <div className="text-xs text-[#5F5D57]">Parallel depth</div>
            </div>

            <div className="rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] p-3">
              <div className="font-mono-tabular text-[11px] font-medium text-[#5F5D57] uppercase">
                Squat Setup
              </div>
              <div className="mt-1 text-sm font-semibold text-[#141413]">{blueprint.squatSetupSummary}</div>
              <div className="font-mono-tabular text-xs text-[#5F5D57]">
                Hip {squatPose.hipMomentArmCm} cm / Knee {squatPose.kneeMomentArmCm} cm
              </div>
            </div>

            <div className="rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] p-3">
              <div className="font-mono-tabular text-[11px] font-medium text-[#5F5D57] uppercase">
                {blueprint.equipment === 'bodyweight_home' ? 'Hinge Match' : 'Deadlift Match'}
              </div>
              <div className="mt-1 text-sm font-semibold text-[#141413]">{blueprint.hingeSetupSummary}</div>
              <div className="font-mono-tabular text-xs text-[#5F5D57]">
                Trunk/Thigh {anthropometry.ratios.trunkToThigh.toFixed(2)}
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#5F5D57]">
            GymBro solves a 2D static-equilibrium model at parallel squat depth with load centered over midfoot. Knee
            forward travel depends on tibia length and ankle dorsiflexion, while wider stances foreshorten effective
            sagittal femur length by cos(abduction angle). Longer femurs relative to torso or tighter ankles increase
            hip moment arm and forward trunk lean, shifting stimulus from quads toward glutes and lower back.
          </p>
          <p className="text-[11px] leading-relaxed text-[#5F5D57]">
            References: Demers et al. (2018, PMC6033510); Kristiansen et al. (2021, PMC8392107); Murawa et al. (2020,
            PMC7289144); von Arx et al. (2021, PMC8599159).
          </p>
        </div>
      ) : null}
    </section>
  );
}

export function BlueprintPage() {
  const [bodyGoal, setBodyGoal] = useState<BodyGoal>('v_taper_aesthetics');
  const [equipment, setEquipment] = useState<EquipmentProfile>('dumbbells_only');
  const [squatFeel, setSquatFeel] = useState<SquatFeel>('forward_lean');

  const [exactOpen, setExactOpen] = useState(false);
  const [useExact, setUseExact] = useState(false);
  const [unit, setUnit] = useState<UnitMode>('cm');
  const [exactValues, setExactValues] = useState<ExactMeasurements>(DEFAULT_EXACT);

  const [showAllMuscles, setShowAllMuscles] = useState(false);
  const [copyDone, setCopyDone] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const muscleStageRef = useRef<HTMLDivElement | null>(null);

  const exactValidation = useMemo(
    () => (useExact ? validateExactInput(exactValues, unit) : { input: null, errors: {} }),
    [useExact, exactValues, unit],
  );

  // Derived synchronously during render — zero useEffect state cascades (rerender-derived-state-no-effect)
  const blueprint = useMemo(
    () =>
      buildBlueprint({
        bodyGoal,
        equipment,
        squatFeel,
        customAnthropometry: useExact ? exactValidation.input : null,
      }),
    [bodyGoal, equipment, squatFeel, useExact, exactValidation.input],
  );

  const activeGoalMeta = GOAL_CARD_META.find((g) => g.id === bodyGoal);
  const activeEquipMeta = EQUIPMENT_OPTIONS.find((e) => e.id === equipment);
  const displayedTargets = showAllMuscles ? blueprint.weeklyTargets : blueprint.weeklyTargets.slice(0, 4);

  function handleUnitSwitch(nextUnit: UnitMode) {
    if (nextUnit === unit) return;
    setExactValues((prev) => {
      const convert = (raw: string) => {
        const num = Number(raw);
        if (!Number.isFinite(num) || raw.trim() === '') return raw;
        const cm = unit === 'in' ? num * CM_PER_INCH : num;
        return formatCmForUnit(String(cm), nextUnit);
      };
      return {
        ...prev,
        heightCm: convert(prev.heightCm),
        torsoCm: convert(prev.torsoCm),
        femurCm: convert(prev.femurCm),
        tibiaCm: convert(prev.tibiaCm),
        armSpanCm: convert(prev.armSpanCm),
      };
    });
    setUnit(nextUnit);
  }

  function updateExactField(field: keyof Omit<ExactMeasurements, 'ankleDeg'>, value: string) {
    setUseExact(true);
    setExactValues((prev) => ({ ...prev, [field]: value }));
  }

  async function handleDownloadPng() {
    setExportingPng(true);
    setExportError(null);
    try {
      await downloadBlueprintPosterPng(blueprint, muscleStageRef.current);
    } catch {
      setExportError('Could not export PNG in this browser. Try Copy Plan instead.');
    } finally {
      setExportingPng(false);
    }
  }

  async function handleCopyPlan() {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://gymbro.app';
    const text = formatCopyPlanText(blueprint, origin);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopyDone(true);
    window.setTimeout(() => setCopyDone(false), 2000);
  }

  return (
    <div className="min-h-dvh bg-[#F7F6F2] text-[#141413]">
      {/* Minimal Top Utility Bar — zero distracting navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E4E2DC] bg-[#F7F6F2]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <a href="/blueprint" className="text-lg font-bold tracking-tight text-[#141413]">
              GymBro
            </a>
            <span className="font-mono-tabular hidden items-center gap-1.5 rounded-full border border-[#E4E2DC] bg-[#F2F1EC] px-2.5 py-1 text-[11px] font-medium tracking-[0.04em] text-[#5F5D57] uppercase sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B4471A]" aria-hidden="true" />
              15-Sec Free Blueprint
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden text-xs text-[#5F5D57] md:inline">Zero login · Runs in your browser</span>
            <a
              href="#waitlist"
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#141413] px-4 text-sm font-medium text-white transition-colors hover:bg-[#2a2a28]"
            >
              Join Beta
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* LEFT 5 COLUMNS: Sticky 3-Tap 15-Sec Blueprint Builder */}
          <aside className="rounded-2xl border border-[#E4E2DC] bg-white p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.06em] text-[#5F5D57] uppercase">
                  15-Sec Blueprint Builder
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.04em] text-[#B4471A] uppercase">
                  Live Sync
                </span>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#141413] sm:text-[28px] sm:leading-[1.2]">
                Build the body you want — with moves that fit you.
              </h1>
              <p className="text-sm leading-relaxed text-[#5F5D57]">
                3 taps, zero tape measure. See your weekly muscle map, highest-impact moves, and 20-minute Rescue Mode.
              </p>
            </div>

            <div className="mt-6 space-y-6">
              {/* Tap 1 — Body Goal */}
              <fieldset className="space-y-2.5">
                <legend className="font-mono-tabular text-[11px] font-semibold tracking-[0.06em] text-[#5F5D57] uppercase">
                  1. Choose Your Body Goal
                </legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {GOAL_CARD_META.map((goal, idx) => {
                    const active = bodyGoal === goal.id;
                    const spanFull = idx === GOAL_CARD_META.length - 1 ? 'sm:col-span-2' : '';
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setBodyGoal(goal.id)}
                        className={`flex min-h-14 items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${spanFull} ${
                          active
                            ? 'border-[#141413] bg-[#141413] text-white'
                            : 'border-[#E4E2DC] bg-[#F7F6F2] text-[#141413] hover:bg-[#F2F1EC]'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">{goal.shortTitle}</span>
                          <span
                            className={`block truncate text-xs ${
                              active ? 'text-[#E4E2DC]' : 'text-[#5F5D57]'
                            }`}
                          >
                            {goal.tagline}
                          </span>
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            active
                              ? 'border-white bg-white text-[#141413]'
                              : 'border-[#C7C5BE] bg-transparent text-transparent'
                          }`}
                        >
                          {ICON_CHECK}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Tap 2 — Equipment */}
              <fieldset className="space-y-2">
                <legend className="font-mono-tabular text-[11px] font-semibold tracking-[0.06em] text-[#5F5D57] uppercase">
                  2. Where You Train
                </legend>
                <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#E4E2DC] bg-[#F2F1EC] p-1">
                  {EQUIPMENT_OPTIONS.map((opt) => {
                    const active = equipment === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setEquipment(opt.id)}
                        className={`min-h-11 rounded-lg px-2 text-center text-xs font-medium transition-colors sm:text-[13px] ${
                          active
                            ? 'bg-white font-semibold text-[#141413] shadow-xs'
                            : 'text-[#5F5D57] hover:text-[#141413]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {activeEquipMeta ? (
                  <p className="text-xs text-[#5F5D57]">{activeEquipMeta.helper}</p>
                ) : null}
              </fieldset>

              {/* Tap 3 — Quick Squat Feel Check */}
              <fieldset className="space-y-2.5">
                <legend className="font-mono-tabular text-[11px] font-semibold tracking-[0.06em] text-[#5F5D57] uppercase">
                  3. Quick Squat Feel Check
                </legend>
                <p className="text-sm font-medium text-[#141413]">When you squat, what happens naturally?</p>
                <div className="flex flex-wrap gap-2">
                  {SQUAT_FEEL_OPTIONS.map((opt) => {
                    const active = !useExact && squatFeel === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setUseExact(false);
                          setSquatFeel(opt.id);
                        }}
                        className={`min-h-11 rounded-full border px-4 py-2 text-xs font-medium transition-colors sm:text-[13px] ${
                          active
                            ? 'border-[#141413] bg-[#141413] text-white'
                            : 'border-[#E4E2DC] bg-[#F2F1EC] text-[#5F5D57] hover:text-[#141413]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {/* Collapsible Optional Exact Proportions (for the 5% of science lifters) */}
                <div className="pt-1">
                  <button
                    type="button"
                    aria-expanded={exactOpen}
                    onClick={() => setExactOpen((prev) => !prev)}
                    className="inline-flex min-h-9 items-center gap-1 text-xs font-medium text-[#5F5D57] underline underline-offset-4 hover:text-[#141413]"
                  >
                    <span>
                      {exactOpen ? 'Hide exact proportions' : 'Enter exact proportions (optional)'}
                    </span>
                  </button>

                  {exactOpen ? (
                    <div className="mt-3 space-y-3 rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.05em] text-[#5F5D57] uppercase">
                          Exact Segment Lengths
                        </span>
                        <div
                          className="inline-flex rounded-lg border border-[#E4E2DC] bg-white p-0.5"
                          role="group"
                          aria-label="Measurement units"
                        >
                          {(['cm', 'in'] as const).map((u) => (
                            <button
                              key={u}
                              type="button"
                              aria-pressed={unit === u}
                              onClick={() => handleUnitSwitch(u)}
                              className={`font-mono-tabular rounded-md px-2.5 py-1 text-xs font-semibold ${
                                unit === u ? 'bg-[#141413] text-white' : 'text-[#5F5D57]'
                              }`}
                            >
                              {u}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label htmlFor="prop-height" className="block text-xs font-medium text-[#141413]">
                            Height ({unit})
                          </label>
                          <input
                            id="prop-height"
                            type="text"
                            inputMode="decimal"
                            value={exactValues.heightCm}
                            onChange={(e) => updateExactField('heightCm', e.target.value)}
                            className="font-mono-tabular mt-1 h-10 w-full rounded-lg border border-[#E4E2DC] bg-white px-2.5 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                          />
                          {exactValidation.errors.heightCm ? (
                            <p className="mt-1 text-[11px] text-[#B4471A]">{exactValidation.errors.heightCm}</p>
                          ) : null}
                        </div>

                        <div>
                          <label htmlFor="prop-torso" className="block text-xs font-medium text-[#141413]">
                            Torso ({unit})
                          </label>
                          <input
                            id="prop-torso"
                            type="text"
                            inputMode="decimal"
                            value={exactValues.torsoCm}
                            onChange={(e) => updateExactField('torsoCm', e.target.value)}
                            className="font-mono-tabular mt-1 h-10 w-full rounded-lg border border-[#E4E2DC] bg-white px-2.5 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                          />
                          {exactValidation.errors.torsoCm ? (
                            <p className="mt-1 text-[11px] text-[#B4471A]">{exactValidation.errors.torsoCm}</p>
                          ) : null}
                        </div>

                        <div>
                          <label htmlFor="prop-femur" className="block text-xs font-medium text-[#141413]">
                            Femur / Thigh ({unit})
                          </label>
                          <input
                            id="prop-femur"
                            type="text"
                            inputMode="decimal"
                            value={exactValues.femurCm}
                            onChange={(e) => updateExactField('femurCm', e.target.value)}
                            className="font-mono-tabular mt-1 h-10 w-full rounded-lg border border-[#E4E2DC] bg-white px-2.5 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                          />
                          {exactValidation.errors.femurCm ? (
                            <p className="mt-1 text-[11px] text-[#B4471A]">{exactValidation.errors.femurCm}</p>
                          ) : null}
                        </div>

                        <div>
                          <label htmlFor="prop-tibia" className="block text-xs font-medium text-[#141413]">
                            Tibia / Shin ({unit})
                          </label>
                          <input
                            id="prop-tibia"
                            type="text"
                            inputMode="decimal"
                            value={exactValues.tibiaCm}
                            onChange={(e) => updateExactField('tibiaCm', e.target.value)}
                            className="font-mono-tabular mt-1 h-10 w-full rounded-lg border border-[#E4E2DC] bg-white px-2.5 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                          />
                          {exactValidation.errors.tibiaCm ? (
                            <p className="mt-1 text-[11px] text-[#B4471A]">{exactValidation.errors.tibiaCm}</p>
                          ) : null}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="prop-armspan" className="block text-xs font-medium text-[#141413]">
                            Arm span ({unit}, optional)
                          </label>
                          <input
                            id="prop-armspan"
                            type="text"
                            inputMode="decimal"
                            value={exactValues.armSpanCm}
                            onChange={(e) => updateExactField('armSpanCm', e.target.value)}
                            className="font-mono-tabular mt-1 h-10 w-full rounded-lg border border-[#E4E2DC] bg-white px-2.5 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                          />
                          {exactValidation.errors.armSpanCm ? (
                            <p className="mt-1 text-[11px] text-[#B4471A]">{exactValidation.errors.armSpanCm}</p>
                          ) : null}
                        </div>

                        <div>
                          <span className="block text-xs font-medium text-[#141413]">Ankle mobility</span>
                          <div className="mt-1 flex gap-1">
                            {ANKLE_CHIPS.map((chip) => {
                              const active = exactValues.ankleDeg === chip.deg;
                              return (
                                <button
                                  key={chip.deg}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => {
                                    setUseExact(true);
                                    setExactValues((prev) => ({ ...prev, ankleDeg: chip.deg }));
                                  }}
                                  className={`flex-1 rounded-lg border px-1.5 py-2 text-[11px] font-medium ${
                                    active
                                      ? 'border-[#141413] bg-[#141413] text-white'
                                      : 'border-[#E4E2DC] bg-white text-[#5F5D57]'
                                  }`}
                                >
                                  {chip.deg}°
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {useExact ? (
                        <div className="flex items-center justify-between border-t border-[#E4E2DC] pt-2.5">
                          <span className="text-[11px] font-medium text-[#2F7D4F]">
                            Using your exact measurements
                          </span>
                          <button
                            type="button"
                            onClick={() => setUseExact(false)}
                            className="text-xs font-medium text-[#5F5D57] underline underline-offset-2 hover:text-[#141413]"
                          >
                            Back to 1-tap feel
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </fieldset>

              {/* Mobile Jump Anchor */}
              <a
                href="#blueprint-results"
                className="flex min-h-11 w-full items-center justify-center rounded-xl border border-[#141413] bg-[#141413] text-sm font-medium text-white lg:hidden"
              >
                Jump to My Blueprint
              </a>
            </div>
          </aside>

          {/* RIGHT 7 COLUMNS: Live Blueprint Results */}
          <div id="blueprint-results" className="space-y-6 lg:col-span-7">
            {/* Hero Blueprint Card: Muscle Map + Weekly Muscle Targets + Share Actions */}
            <section className="rounded-2xl border border-[#E4E2DC] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-2xl font-semibold tracking-tight text-[#141413]">
                      Your {blueprint.goalShortTitle} Blueprint
                    </h2>
                    <span className="font-mono-tabular rounded-full border border-[#E4E2DC] bg-[#F2F1EC] px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] text-[#141413] uppercase">
                      {blueprint.equipmentLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#5F5D57]">
                    {blueprint.archetype.label} · {blueprint.archetype.plainSummary}
                  </p>
                </div>

                <span className="font-mono-tabular shrink-0 text-[11px] font-semibold tracking-[0.05em] text-[#5F5D57] uppercase">
                  {activeGoalMeta?.splitLabel ?? '4 Days / Week'}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                {/* Left: Verified MIT react-body-highlighter Front + Back Muscle Map */}
                <div className="md:col-span-6">
                  <MuscleMap
                    priorityMuscles={blueprint.priorityMuscles}
                    supportingMuscles={blueprint.supportingMuscles}
                    stageRef={muscleStageRef}
                  />
                </div>

                {/* Right: Weekly Muscle Targets & Export Actions */}
                <div className="flex flex-col gap-5 md:col-span-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.06em] text-[#5F5D57] uppercase">
                        Weekly Muscle Targets
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAllMuscles((prev) => !prev)}
                        className="text-xs font-medium text-[#5F5D57] underline underline-offset-2 hover:text-[#141413]"
                      >
                        {showAllMuscles ? 'Top 4' : 'All 8 muscles'}
                      </button>
                    </div>

                    {displayedTargets.map((item) => (
                      <div key={item.muscle} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-medium text-[#141413]">{item.label}</span>
                          <span
                            className={`font-mono-tabular text-sm font-semibold ${
                              item.isPriority ? 'text-[#B4471A]' : 'text-[#1F4FD1]'
                            }`}
                          >
                            {item.targetSets} <span className="text-xs font-normal text-[#5F5D57]">sets/wk</span>
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#F2F1EC]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              item.isPriority ? 'bg-[#B4471A]' : 'bg-[#1F4FD1]'
                            }`}
                            style={{ width: `${item.barPct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Primary Share Actions */}
                  <div className="space-y-2">
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <button
                        type="button"
                        disabled={exportingPng}
                        onClick={handleDownloadPng}
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#141413] px-4 text-sm font-medium text-white transition-colors hover:bg-[#2a2a28] disabled:opacity-60"
                      >
                        {ICON_DOWNLOAD}
                        <span>{exportingPng ? 'Rendering PNG...' : 'Download Card PNG'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyPlan}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#E4E2DC] bg-[#F7F6F2] px-4 text-sm font-medium text-[#141413] transition-colors hover:bg-[#F2F1EC]"
                      >
                        {copyDone ? ICON_CHECK : ICON_COPY}
                        <span>{copyDone ? 'Copied!' : 'Copy Plan'}</span>
                      </button>
                    </div>
                    {exportError ? (
                      <p className="text-xs text-[#B4471A]">{exportError}</p>
                    ) : (
                      <p className="text-xs text-[#5F5D57]">
                        Exports a crisp 1080×1350 card for group chats, Discord, or Stories.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Top 3 Highest-Impact Moves */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-mono-tabular text-xs font-semibold tracking-[0.06em] text-[#5F5D57] uppercase">
                  Top 3 Highest-Impact Moves for Your Build &amp; Gear
                </h3>
                <span className="font-mono-tabular text-[11px] font-medium text-[#5F5D57] uppercase">
                  Goal Match / 100
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                {blueprint.topMoves.map((item, idx) => (
                  <article
                    key={item.exercise.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E4E2DC] bg-white p-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular rounded-md bg-[#F2F1EC] px-2 py-0.5 text-[11px] font-semibold text-[#5F5D57] uppercase">
                          0{idx + 1} · {MUSCLE_LABELS[item.primaryMuscle]}
                        </span>
                        <span className="font-mono-tabular text-sm font-bold text-[#B4471A]">
                          {item.impact.goalAlignmentScore}
                          <span className="text-xs font-normal text-[#5F5D57]">/100</span>
                        </span>
                      </div>

                      <h4 className="text-base font-semibold leading-snug text-[#141413]">
                        {item.exercise.name}
                      </h4>

                      <div className="flex flex-wrap gap-1.5">
                        <span className="font-mono-tabular rounded border border-[#E4E2DC] bg-[#F7F6F2] px-1.5 py-0.5 text-[11px] text-[#5F5D57]">
                          SFR {item.impact.stimulusToFatigueRatio}
                        </span>
                        {equipment === 'bodyweight_home' && item.exercise.bodyweightLoadFraction ? (
                          <span className="font-mono-tabular rounded border border-[#1F4FD1]/25 bg-[#1F4FD1]/10 px-1.5 py-0.5 text-[11px] font-medium text-[#1F4FD1]">
                            {Math.round(item.exercise.bodyweightLoadFraction * 100)}% BW load
                          </span>
                        ) : null}
                      </div>

                      <p className="text-xs leading-relaxed text-[#5F5D57]">{item.impact.insight}</p>
                    </div>

                    {equipment === 'bodyweight_home' && item.exercise.progressionNext ? (
                      <p className="border-t border-[#F2F1EC] pt-2.5 text-[11px] leading-relaxed text-[#141413]">
                        <span className="font-semibold">Next step:</span> {item.exercise.progressionNext}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>

            {/* 2-Column Row: Smart Swap + Streak Shield (20-Min Rescue Mode) */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Smart Swap Card */}
              <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E4E2DC] border-l-4 border-l-[#B4471A] bg-white p-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[#B4471A]">
                    <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.06em] uppercase">
                      Smart Swap for Your Build
                    </span>
                    {ICON_SWAP}
                  </div>
                  <h3 className="text-base font-semibold leading-snug text-[#141413]">
                    {blueprint.smartSwap.headline}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#5F5D57]">
                    {blueprint.smartSwap.explanation}
                  </p>
                </div>

                <div className="rounded-xl border border-[#B4471A]/20 bg-[#B4471A]/5 p-3">
                  <div className="font-mono-tabular text-[10px] font-semibold tracking-[0.06em] text-[#B4471A] uppercase">
                    Better Match ({blueprint.equipmentLabel})
                  </div>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-[#141413]">
                    {blueprint.smartSwap.swapRecommendation}
                  </p>
                </div>
              </section>

              {/* Streak Shield — 20-Min Rescue Mode */}
              <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E4E2DC] bg-white p-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.06em] text-[#5F5D57] uppercase">
                      Streak Shield · 20-Min Rescue
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#2F7D4F]/25 bg-[#2F7D4F]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#2F7D4F]">
                      {ICON_SHIELD}
                      <span>Saves your streak</span>
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#5F5D57]">
                    Packed day or low sleep? Run these 3 priority moves in {blueprint.rescuePlan.estimatedMinutes} min
                    to keep muscle and weekly momentum.
                  </p>
                </div>

                <ol className="space-y-1.5">
                  {blueprint.rescuePlan.recommendedMovements.map((move, idx) => (
                    <li
                      key={move.exerciseId}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#F7F6F2] px-3 py-2 text-xs"
                    >
                      <span className="min-w-0 truncate font-medium text-[#141413]">
                        <span className="font-mono-tabular mr-2 text-[#5F5D57]">0{idx + 1}</span>
                        {move.exerciseName}
                      </span>
                      <span className="font-mono-tabular shrink-0 text-[11px] font-semibold text-[#5F5D57]">
                        {move.sets} sets · RIR {move.targetRir}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {/* Single-Field Founding Beta Waitlist */}
            <WaitlistSection
              blueprint={blueprint}
              squatFeel={squatFeel}
              usedExactProportions={useExact && exactValidation.input !== null}
            />

            {/* Optional Collapsible Science & 2D Lever Details */}
            <ScienceDetailsDrawer blueprint={blueprint} />
          </div>
        </div>
      </main>

      <footer className="mt-10 border-t border-[#E4E2DC] bg-[#F2F1EC]/70 py-8">
        <div className="mx-auto max-w-7xl space-y-2 px-4 sm:px-6 lg:px-10">
          <p className="max-w-4xl text-xs leading-relaxed text-[#5F5D57]">{NON_MEDICAL_DISCLAIMER}</p>
          <p className="font-mono-tabular text-[11px] text-[#5F5D57]">
            GymBro · Swiss Athletic Blueprint · Zero-adapter Vite + React + Hono PWA
          </p>
        </div>
      </footer>
    </div>
  );
}
