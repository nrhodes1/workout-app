import { describe, expect, it } from 'vitest';
import { streak } from './streak';
import { isTrainingWeekday, reconcile, skipToday, trainToday } from './planner';
import { completeSession, logSet, startSession } from './session';
import { defaultState } from './state';
import { addDays } from './dates';
import type { AppState } from './types';

// 2026-10-12 is a Monday. Default training days: Mon, Tue, Thu, Sat.
const MON = '2026-10-12';

/** Complete a workout on `date` (the session is created for that date). */
function train(state: AppState, date: string): AppState {
  // On a scheduled rest day the user taps "Train anyway" first.
  let s = isTrainingWeekday(state, date) ? state : trainToday(state, date);
  s = startSession(s, date, 1);
  s = logSet(s, date, { exerciseId: 'pushup', setIndex: 0, weightLb: 0, reps: 10, completedAt: 2 });
  return completeSession(s, date, 3);
}

/** Walk day by day like the real app: reconcile at the start of each day, train on the chosen ones. */
function live(start: string, days: number, trainOn: (d: string, i: number) => boolean): AppState {
  let s = defaultState(start);
  for (let i = 0; i < days; i++) {
    const d = addDays(start, i);
    s = reconcile(s, d);
    if (trainOn(d, i)) s = train(s, d);
  }
  return s;
}

describe('streak', () => {
  it('is zero for a new user and starts at one after the first workout', () => {
    const fresh = defaultState(MON);
    expect(streak(fresh, MON)).toEqual({ current: 0, best: 0, doneToday: false });
    expect(streak(train(fresh, MON), MON)).toMatchObject({ current: 1, doneToday: true });
  });

  it('skips scheduled rest days instead of breaking on them', () => {
    // Mon, Tue trained; Wed is a rest day; Thu trained.
    const days = new Set(['2026-10-12', '2026-10-13', '2026-10-15']);
    const s = live(MON, 4, (d) => days.has(d));
    expect(streak(s, '2026-10-15')).toMatchObject({ current: 3, best: 3 });
  });

  it('counts a workout on a rest day', () => {
    const days = new Set(['2026-10-12', '2026-10-13', '2026-10-14', '2026-10-15']); // Wed is a rest day
    const s = live(MON, 4, (d) => days.has(d));
    expect(streak(s, '2026-10-15').current).toBe(4);
  });

  it('is broken by a missed training day', () => {
    // Mon trained, Tue missed, Wed rest, Thu trained.
    const s = live(MON, 4, (d) => d === '2026-10-12' || d === '2026-10-15');
    expect(streak(s, '2026-10-15')).toMatchObject({ current: 1, best: 1 });
  });

  it('is broken by "Not today"', () => {
    let s = live(MON, 2, (d) => d === '2026-10-12');
    s = skipToday(reconcile(s, '2026-10-13'), '2026-10-13');
    expect(streak(s, '2026-10-13').current).toBe(0);
    // ...and the next training day starts a new one
    s = reconcile(s, '2026-10-15');
    expect(streak(train(s, '2026-10-15'), '2026-10-15').current).toBe(1);
  });

  it('stays alive while today is still open', () => {
    const s = live(MON, 2, () => true); // Mon, Tue done
    const wed = reconcile(s, '2026-10-14'); // Wed: rest day, nothing yet
    expect(streak(wed, '2026-10-14')).toMatchObject({ current: 2, doneToday: false });
    const thu = reconcile(s, '2026-10-15'); // Thu: training day, not trained yet
    expect(streak(thu, '2026-10-15').current).toBe(2);
  });

  it('counts several workouts in a day as one day', () => {
    let s = train(defaultState(MON), MON);
    s = { ...s, sessions: { ...s.sessions, [`${MON}#2`]: { ...s.sessions[MON] } } };
    expect(streak(s, MON).current).toBe(1);
  });

  it('remembers the best run after a break', () => {
    // Mon, Tue, Thu, Sat done (4), then a missed Mon, then Tue done.
    const days = new Set(['2026-10-12', '2026-10-13', '2026-10-15', '2026-10-17', '2026-10-20']);
    const s = live(MON, 9, (d) => days.has(d));
    expect(streak(s, '2026-10-20')).toMatchObject({ current: 1, best: 4 });
  });
});
