import type { ExerciseAnimation, Timing } from './types';

export const DEFAULT_TIMING: Timing = { holdStart: 500, toEnd: 1500, holdEnd: 600, toStart: 1900 };

export function loopLength(t: Timing): number {
  return t.holdStart + t.toEnd + t.holdEnd + t.toStart;
}

type Easing = NonNullable<ExerciseAnimation['easing']>;

export function ease(t: number, kind: Easing = 'cubic'): number {
  const x = Math.min(1, Math.max(0, t));
  if (kind === 'linear') return x;
  if (kind === 'sine') return -(Math.cos(Math.PI * x) - 1) / 2;
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Raw position along the start → end path (0 = start pose, 1 = end pose) at time `ms`
 * within the loop: hold at start, move to end, hold, move back.
 */
export function progressAt(ms: number, timing: Timing = DEFAULT_TIMING): number {
  const total = loopLength(timing);
  const t = ((ms % total) + total) % total;
  if (t < timing.holdStart) return 0;
  if (t < timing.holdStart + timing.toEnd) return (t - timing.holdStart) / timing.toEnd;
  if (t < timing.holdStart + timing.toEnd + timing.holdEnd) return 1;
  return 1 - (t - timing.holdStart - timing.toEnd - timing.holdEnd) / timing.toStart;
}

/** Eased interpolation fraction at time `ms`. */
export function fractionAt(ms: number, anim: Pick<ExerciseAnimation, 'timing' | 'easing'>): number {
  return ease(progressAt(ms, anim.timing), anim.easing);
}
