import type { Timing } from './types';

/** One rep in 4.5 s; lowering is slower than lifting. */
export const DEFAULT_TIMING: Timing = [500, 1500, 600, 1900];

export const loopLength = (t: Timing) => t[0] + t[1] + t[2] + t[3];

/** Ease-in-out cubic. */
export function ease(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Raw position along start → end (0 to 1) at time `ms`: hold at start, move to end, hold, move back. */
export function progressAt(ms: number, [holdStart, toEnd, holdEnd, toStart]: Timing = DEFAULT_TIMING): number {
  const total = holdStart + toEnd + holdEnd + toStart;
  const t = ((ms % total) + total) % total;
  if (t < holdStart) return 0;
  if (t < holdStart + toEnd) return (t - holdStart) / toEnd;
  if (t < holdStart + toEnd + holdEnd) return 1;
  return 1 - (t - holdStart - toEnd - holdEnd) / toStart;
}

/** Eased progress at time `ms`. */
export const fractionAt = (ms: number, timing?: Timing) => ease(progressAt(ms, timing));
