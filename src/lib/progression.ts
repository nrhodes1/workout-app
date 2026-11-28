import { requiresDumbbell, weightUnit } from '../data/exercises';
import type { Exercise, LoggedSet, Session } from './types';

/** A jump to the next dumbbell is "large" when it exceeds both of these. */
export const MAX_JUMP_LB = 10;
export const MAX_JUMP_RATIO = 1.35;
export const TEMPO_EXTRA_REPS = 2;

export interface Suggestion {
  weightLb: number;
  repTarget?: number;
  seconds?: number;
  note?: string;
}

export interface LastPerformance {
  date: string;
  sets: LoggedSet[];
  plannedSets?: number;
}

/** Largest owned dumbbell at or below the target, otherwise the lightest one. */
export function snapToOwned(target: number, dumbbells: number[]): number {
  const sorted = [...dumbbells].sort((a, b) => a - b);
  if (sorted.length === 0) return target;
  let best = sorted[0];
  for (const w of sorted) if (w <= target) best = w;
  return best;
}

export function isLargeJump(from: number, to: number): boolean {
  const delta = to - from;
  if (delta <= 5) return false;
  return delta > MAX_JUMP_LB || to / from > MAX_JUMP_RATIO;
}

/** Most recent completed session that logged this exercise, excluding `excludeDate`. */
export function lastPerformance(
  sessions: Record<string, Session>,
  exerciseId: string,
  excludeDate?: string,
): LastPerformance | null {
  const dates = Object.keys(sessions)
    .filter((d) => d !== excludeDate && sessions[d].completedAt)
    .sort()
    .reverse();
  for (const d of dates) {
    const s = sessions[d];
    const sets = s.sets
      .filter((x) => x.exerciseId === exerciseId && (x.reps !== undefined || x.seconds !== undefined))
      .sort((a, b) => a.setIndex - b.setIndex);
    if (sets.length) {
      const plannedSets = s.planned.find((p) => p.exerciseId === exerciseId)?.sets;
      return { date: d, sets, plannedSets };
    }
  }
  return null;
}

export function formatLast(ex: Exercise, last: LastPerformance | null): string | null {
  if (!last) return null;
  if (ex.kind === 'timed') return `Last time: ${last.sets.map((s) => `${s.seconds ?? 0}s`).join(', ')}`;
  const w = Math.max(...last.sets.map((s) => s.weightLb));
  const reps = last.sets.map((s) => s.reps ?? 0).join(', ');
  return requiresDumbbell(ex) ? `Last time: ${w} ${weightUnit(ex)} × ${reps}` : `Last time: ${reps} reps`;
}

export function defaultWeight(ex: Exercise, dumbbells: number[]): number {
  if (!requiresDumbbell(ex)) return 0;
  return snapToOwned(ex.startLb ?? 20, dumbbells);
}

function midReps(range: [number, number]): number {
  return Math.round((range[0] + range[1]) / 2);
}

/**
 * Double progression. Always reads the logged (possibly edited) numbers.
 * A shortfall on any set holds the weight; only a clean top-of-range sweep moves it up.
 */
export function suggest(
  ex: Exercise,
  sessions: Record<string, Session>,
  dumbbells: number[],
  excludeDate?: string,
): Suggestion {
  const last = lastPerformance(sessions, ex.id, excludeDate);

  if (ex.kind === 'timed') {
    const base = ex.seconds ?? 30;
    if (!last) return { weightLb: 0, seconds: base };
    const prevTarget = last.sets[0].targetSeconds ?? base;
    const needed = last.plannedSets ?? last.sets.length;
    const met = last.sets.length >= needed && last.sets.every((s) => (s.seconds ?? 0) >= (s.targetSeconds ?? prevTarget));
    if (met) {
      const next = Math.min(prevTarget + 5, base * 3);
      return { weightLb: 0, seconds: next, note: next > prevTarget ? `Up from ${prevTarget}s` : undefined };
    }
    return { weightLb: 0, seconds: prevTarget };
  }

  const range = ex.repRange ?? [8, 12];
  const [lo, hi] = range;
  const loaded = requiresDumbbell(ex);

  if (!last) return { weightLb: defaultWeight(ex, dumbbells), repTarget: midReps(range) };

  const lastW = loaded ? Math.max(...last.sets.map((s) => s.weightLb)) : 0;
  const needed = last.plannedSets ?? last.sets.length;
  const reps = last.sets.map((s) => s.reps ?? 0);
  const allTop =
    last.sets.length >= needed && last.sets.every((s) => s.weightLb === lastW && (s.reps ?? 0) >= hi);

  let weight = lastW;
  let note: string | undefined;
  if (loaded && !dumbbells.includes(lastW)) {
    weight = snapToOwned(lastW, dumbbells);
    note = 'Adjusted to your current dumbbells';
    return { weightLb: weight, repTarget: midReps(range), note };
  }

  if (allTop) {
    if (loaded) {
      const heavier = [...dumbbells].sort((a, b) => a - b).find((w) => w > lastW);
      if (heavier !== undefined && !isLargeJump(lastW, heavier)) {
        return { weightLb: heavier, repTarget: lo, note: `Up from ${lastW} lb` };
      }
      return {
        weightLb: lastW,
        repTarget: hi + TEMPO_EXTRA_REPS,
        note:
          heavier === undefined
            ? 'Heaviest dumbbell reached: slow the lowering to 3 seconds or add reps'
            : `Next dumbbell is a big jump: slow the lowering to 3 seconds or add ${TEMPO_EXTRA_REPS} reps`,
      };
    }
    return { weightLb: 0, repTarget: hi + TEMPO_EXTRA_REPS, note: 'Slow the lowering to 3 seconds or add reps' };
  }

  const minReps = Math.min(...reps);
  const repTarget = Math.min(hi, Math.max(lo, minReps + 1));
  return { weightLb: weight, repTarget };
}
