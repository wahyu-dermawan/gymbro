/**
 * Zero-friction Notepad Parser
 * Parses natural gym shorthand like:
 *   "squat 100kg x 6 @8"
 *   "bench 80x8 rir 2"
 *   "rdl 110 x 10 @7.5 3s"
 *   "sumo 140x5 @10 fail"
 * into structured LoggedSetInput objects.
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

  // Match "<optional exercise> <load>[kg|lb] x <reps> <optional modifiers>"
  const setPattern =
    /^(?<ex>[a-zA-Z\s\-/]+?)?\s*(?<load>\d+(?:\.\d+)?)\s*(?<unit>kg|lbs|lb)?\s*[x×*]\s*(?<reps>\d+)(?<rest>.*)$/i;
  const match = trimmed.match(setPattern);
  if (!match?.groups) {
    return {
      ok: false,
      error: `Could not parse "${trimmed}". Expected format like "squat 100kg x 6 @8".`,
    };
  }

  const rawEx = (match.groups['ex'] ?? '').trim();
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

  let loadKg = Number(match.groups['load']);
  const unit = (match.groups['unit'] ?? 'kg').toLowerCase();
  if (unit === 'lb' || unit === 'lbs') {
    loadKg = Number((loadKg * 0.45359237).toFixed(2));
  }

  const reps = Number(match.groups['reps']);
  const restText = (match.groups['rest'] ?? '').trim();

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
