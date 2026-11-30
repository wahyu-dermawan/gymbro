import { memo, useMemo, type RefObject } from 'react';
import Model, { type IExerciseData, type Muscle } from 'react-body-highlighter';

import type { MuscleGroup } from '../../engine/types.ts';

interface MuscleMapProps {
  priorityMuscles: MuscleGroup[];
  supportingMuscles: MuscleGroup[];
  stageRef?: RefObject<HTMLDivElement | null>;
  compact?: boolean;
}

/**
 * Maps GymBro Pillar 0 MuscleGroups to verified MIT react-body-highlighter anatomy slugs.
 * Never hand-codes human anatomical SVG paths.
 */
const ENGINE_TO_HIGHLIGHTER_SLUGS: Record<MuscleGroup, readonly Muscle[]> = {
  chest: ['chest'],
  side_delts: ['front-deltoids', 'back-deltoids'],
  lats_back: ['upper-back', 'trapezius', 'lower-back'],
  arms: ['biceps', 'triceps'],
  quads: ['quadriceps'],
  glutes: ['gluteal'],
  hamstrings: ['hamstring'],
  calves: ['calves'],
};

// Index 0 = frequency 1 (Supporting -> Cobalt Blue), Index 1 = frequency 2 (Primary Target -> Burnt Orange)
const HIGHLIGHTED_COLORS = ['#1F4FD1', '#B4471A'];
const ANATOMY_BASE_COLOR = '#EFECE6';
const MODEL_STYLE = { width: '100%', maxWidth: '172px', margin: '0 auto' } as const;
const COMPACT_MODEL_STYLE = { width: '100%', maxWidth: '138px', margin: '0 auto' } as const;

function buildHighlighterData(
  priorityMuscles: MuscleGroup[],
  supportingMuscles: MuscleGroup[],
): IExerciseData[] {
  const prioritySlugs = Array.from(
    new Set(priorityMuscles.flatMap((m) => ENGINE_TO_HIGHLIGHTER_SLUGS[m])),
  );
  const prioritySet = new Set<Muscle>(prioritySlugs);
  const supportingSlugs = Array.from(
    new Set(
      supportingMuscles
        .flatMap((m) => ENGINE_TO_HIGHLIGHTER_SLUGS[m])
        .filter((slug) => !prioritySet.has(slug)),
    ),
  );

  const data: IExerciseData[] = [];
  if (supportingSlugs.length > 0) {
    data.push({ name: 'Supporting Stimulus', muscles: supportingSlugs, frequency: 1 });
  }
  if (prioritySlugs.length > 0) {
    data.push({ name: 'Primary Goal Focus', muscles: prioritySlugs, frequency: 2 });
  }
  return data;
}

export const MuscleMap = memo(function MuscleMap({
  priorityMuscles,
  supportingMuscles,
  stageRef,
  compact = false,
}: MuscleMapProps) {
  const data = useMemo(
    () => buildHighlighterData(priorityMuscles, supportingMuscles),
    [priorityMuscles, supportingMuscles],
  );
  const style = compact ? COMPACT_MODEL_STYLE : MODEL_STYLE;

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={stageRef}
        className="gymbro-anatomy-stage grid grid-cols-2 items-center gap-3 rounded-xl border border-[#E4E2DC] bg-white px-3 py-4 sm:gap-5 sm:px-5"
        role="img"
        aria-label="Front and back human muscle map highlighting primary and supporting goal muscles"
      >
        <div className="flex flex-col items-center gap-1.5" data-view="anterior">
          <Model
            type="anterior"
            data={data}
            bodyColor={ANATOMY_BASE_COLOR}
            highlightedColors={HIGHLIGHTED_COLORS}
            style={style}
          />
          <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.08em] text-[#5F5D57] uppercase">
            Anterior (Front)
          </span>
        </div>

        <div className="flex flex-col items-center gap-1.5 border-l border-[#E4E2DC] pl-3 sm:pl-5" data-view="posterior">
          <Model
            type="posterior"
            data={data}
            bodyColor={ANATOMY_BASE_COLOR}
            highlightedColors={HIGHLIGHTED_COLORS}
            style={style}
          />
          <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.08em] text-[#5F5D57] uppercase">
            Posterior (Back)
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#B4471A]/25 bg-[#B4471A]/10 px-3 py-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B4471A]" aria-hidden="true" />
          <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.04em] text-[#B4471A] uppercase">
            Primary Target
          </span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#1F4FD1]/25 bg-[#1F4FD1]/10 px-3 py-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#1F4FD1]" aria-hidden="true" />
          <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.04em] text-[#1F4FD1] uppercase">
            Supporting
          </span>
        </div>
      </div>
    </div>
  );
});
