/**
 * Zero-friction Notepad Parser
 * Supports both weighted gym sets and zero-equipment home bodyweight shorthand:
 *   "squat 100kg x 6 @8"
 *   "bench 80x8 rir 2"
 *   "rdl 225lb x 8 rir 2 3s"
 *   "pushup x 18 @8"
 *   "bw pushup x 15 rir 2"
 *   "pushup +10kg x 12 @8"
 *   "bss x 12 @8 3s"
 */

import { resolveExercise } from './exercises.ts';
import type { LoggedSetInput } from './types.ts';

export interface ParsedNotepadResult {
  ok: true;
  set: LoggedSetInput;
  exerciseName: string;
}

export interface ParsedNotepadError {
  ok: false;
  error: string;
}

export function parseNotepadLine(
  line: string,
  fallbackExerciseId?: string,
): ParsedNotepadResult | ParsedNotepadError {
  const trimmed = line.trim();
  if (!trimmed) {
    return { ok: false, error: 'Empty line.' };
  }

  // Pattern 1: Weighted or loaded-bodyweight ("squat 100kg x 6 @8", "pushup +10kg x 12 @8", "70kg x 8 @8")
  const weightedPattern =
    /^(?<ex>[a-zA-Z\s\-/]+?)?\s*\+?\s*(?<load>\d+(?:\.\d+)?)\s*(?<unit>kg|lbs|lb)?\s*[x×*]\s*(?<reps>\d+)(?<rest>.*)$/i;

  // Pattern 2: Pure bodyweight ("pushup x 18 @8", "bw bss x 12 rir 2 3s", "bw x 15 @8")
  const bodyweightPattern =
    /^(?<ex>[a-zA-Z\s\-/]+?)\s*(?:bw\s*)?[x×*]\s*(?<reps>\d+)(?<rest>.*)$/i;

  let rawEx = '';
  let loadKg = 0;
  let reps = 0;
  let restText = '';

  const wMatch = trimmed.match(weightedPattern);
  if (wMatch?.groups) {
    rawEx = (wMatch.groups['ex'] ?? '').replace(/\bbw\b/i, '').trim();
    loadKg = Number(wMatch.groups['load']);
    const unit = (wMatch.groups['unit'] ?? 'kg').toLowerCase();
    if (unit === 'lb' || unit === 'lbs') {
      loadKg = Number((loadKg * 0.45359237).toFixed(2));
    }
    reps = Number(wMatch.groups['reps']);
    restText = (wMatch.groups['rest'] ?? '').trim();
  } else {
    const bwMatch = trimmed.match(bodyweightPattern);
    if (!bwMatch?.groups) {
      return {
        ok: false,
        error: `Could not parse "${trimmed}". Expected format like "squat 100kg x 6 @8" or "pushup x 18 @8".`,
      };
    }
    rawEx = (bwMatch.groups['ex'] ?? '').replace(/\bbw\b/i, '').trim();
    loadKg = 0;
    reps = Number(bwMatch.groups['reps']);
    restText = (bwMatch.groups['rest'] ?? '').trim();
  }

  const exercise = rawEx
    ? resolveExercise(rawEx)
    : fallbackExerciseId
      ? resolveExercise(fallbackExerciseId)
      : null;

  if (!exercise) {
    return {
      ok: false,
      error: rawEx
        ? `Unknown exercise "${rawEx}".`
        : 'No exercise specified and no active exercise context.',
    };
  }

  let rpe: number | undefined;
  let rir: number | undefined;
  let tensionSecondsPerRep: number | undefined;
  let reachedMomentaryFailure = false;

  const rpeMatch = restText.match(/(?:@|rpe\s*)(\d+(?:\.\d+)?)/i);
  if (rpeMatch?.[1]) {
    rpe = Number(rpeMatch[1]);
  }

  const rirMatch = restText.match(/rir\s*(\d+(?:\.\d+)?)/i);
  if (rirMatch?.[1]) {
    rir = Number(rirMatch[1]);
  }

  const tempoMatch = restText.match(/(\d+(?:\.\d+)?)\s*s\b/i);
  if (tempoMatch?.[1]) {
    tensionSecondsPerRep = Number(tempoMatch[1]);
  }

  if (/\b(fail|failure|amrap|mf)\b/i.test(restText)) {
    reachedMomentaryFailure = true;
    rir = 0;
  }

  return {
    ok: true,
    exerciseName: exercise.name,
    set: {
      exerciseId: exercise.id,
      loadKg,
      reps,
      rpe,
      rir,
      tensionSecondsPerRep,
      reachedMomentaryFailure,
    },
  };
}
