import { addDays } from './dates';
import type { AppState } from './types';

export interface Streak {
  /** Days in a row with a completed workout, ignoring scheduled rest days. */
  current: number;
  best: number;
  doneToday: boolean;
}

/**
 * A day counts when a workout was completed. Scheduled rest days are skipped: they neither add to the
 * streak nor break it. A scheduled training day with no workout (missed, or "Not today") breaks it.
 * Training on a rest day still counts. Today never breaks the streak while it is still open.
 */
export function streak(state: AppState, today: string): Streak {
  const done = new Set<string>();
  for (const s of Object.values(state.sessions)) if (s.completedAt) done.add(s.date);

  const earliest = [state.createdAt, ...done, ...Object.keys(state.missed), ...Object.keys(state.rescheduled)].reduce((a, b) => (a < b ? a : b));
  const broke = (d: string) => !done.has(d) && (!!state.missed[d] || !!state.rescheduled[d]);

  const doneToday = done.has(today);
  let current = doneToday ? 1 : 0;
  if (!doneToday && state.rescheduled[today]) {
    current = 0; // tapped "Not today": the streak is over unless they train anyway
  } else {
    for (let d = addDays(today, -1); d >= earliest; d = addDays(d, -1)) {
      if (done.has(d)) current++;
      else if (broke(d)) break;
    }
  }

  let best = 0;
  let run = 0;
  for (let d = earliest; d <= today; d = addDays(d, 1)) {
    if (done.has(d)) {
      run++;
      best = Math.max(best, run);
    } else if (broke(d)) {
      run = 0;
    }
  }
  return { current, best: Math.max(best, current), doneToday };
}
