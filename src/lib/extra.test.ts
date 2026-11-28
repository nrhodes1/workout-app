import { describe, expect, it } from 'vitest';
import { buildSchedule, planFor, reconcile } from './planner';
import { lastPerformance } from './progression';
import {
  activeSessionKey,
  cancelExtra,
  chooseExtra,
  completeSession,
  editSet,
  logSet,
  sessionsOn,
  setTodayMinutes,
  startExtraSession,
  startSession,
} from './session';
import { defaultState } from './state';
import type { AppState } from './types';

// 2026-10-12 is a Monday. Default training days: Mon, Tue, Thu, Sat; rotation Push, Pull, Legs.
const MON = '2026-10-12';
const TUE = '2026-10-13';

/** Push done on Monday with one logged set. */
function afterPush(): AppState {
  let state = startSession(defaultState(MON), MON, 1);
  state = logSet(state, MON, { exerciseId: 'pushup', setIndex: 0, weightLb: 0, reps: 12, completedAt: 5 });
  return completeSession(state, MON, 10);
}

describe('extra workouts', () => {
  it('can only be chosen once today\'s workout is done', () => {
    const fresh = defaultState(MON);
    expect(chooseExtra(fresh, MON, 'Core')).toBe(fresh);
    expect(chooseExtra(afterPush(), MON, 'Core').extra).toEqual({ date: MON, type: 'Core' });
  });

  it('starts as a second session on the same date and leaves the first untouched', () => {
    const done = afterPush();
    const firstSession = done.sessions[MON];
    let state = chooseExtra(done, MON, 'Pull');
    state = startExtraSession(state, MON, 20);
    expect(Object.keys(state.sessions).sort()).toEqual([MON, `${MON}#2`]);
    expect(state.sessions[MON]).toBe(firstSession);
    expect(state.sessions[`${MON}#2`].type).toBe('Pull');
    expect(state.sessions[`${MON}#2`].date).toBe(MON);
    expect(state.extra).toBeNull();
    expect(activeSessionKey(state, MON)).toBe(`${MON}#2`);
  });

  it('a rotation workout pulls the plan forward when finished', () => {
    // Push done (pointer 1). Extra Pull -> pointer 2, so tomorrow is Legs.
    let state = startExtraSession(chooseExtra(afterPush(), MON, 'Pull'), MON, 20);
    state = logSet(state, `${MON}#2`, { exerciseId: 'db-curl', setIndex: 0, weightLb: 20, reps: 10, completedAt: 25 });
    state = completeSession(state, `${MON}#2`, 30);
    expect(state.rotation.pointer).toBe(2);
    expect(buildSchedule(state, MON, 7)[0]).toMatchObject({ date: TUE, type: 'Legs' });
  });

  it('a non-rotation type leaves the rotation where it is', () => {
    let state = startExtraSession(chooseExtra(afterPush(), MON, 'Core'), MON, 20);
    state = completeSession(logSet(state, `${MON}#2`, { exerciseId: 'plank', setIndex: 0, weightLb: 0, seconds: 40, completedAt: 25 }), `${MON}#2`, 30);
    expect(state.rotation.pointer).toBe(1);
    expect(buildSchedule(state, MON, 7)[0]).toMatchObject({ date: TUE, type: 'Pull' });
  });

  it('can be repeated, and cancelled before it starts', () => {
    let state = startExtraSession(chooseExtra(afterPush(), MON, 'Arms'), MON, 20);
    state = completeSession(logSet(state, `${MON}#2`, { exerciseId: 'db-curl', setIndex: 0, weightLb: 20, reps: 10, completedAt: 25 }), `${MON}#2`, 30);
    state = startExtraSession(chooseExtra(state, MON, 'Core'), MON, 40);
    expect(sessionsOn(state, MON).map(([k]) => k)).toEqual([MON, `${MON}#2`, `${MON}#3`]);
    const cancelled = cancelExtra(chooseExtra(afterPush(), MON, 'Arms'));
    expect(cancelled.extra).toBeNull();
  });

  it('cannot start a second extra while one is in progress', () => {
    let state = startExtraSession(chooseExtra(afterPush(), MON, 'Arms'), MON, 20);
    expect(chooseExtra(state, MON, 'Core')).toBe(state);
    state = { ...state, extra: { date: MON, type: 'Core' } };
    expect(startExtraSession(state, MON, 30)).toBe(state);
  });

  it('its logged sets feed progression and can be edited like any other', () => {
    let state = startExtraSession(chooseExtra(afterPush(), MON, 'Arms'), MON, 20);
    for (let i = 0; i < 3; i++) {
      state = logSet(state, `${MON}#2`, { exerciseId: 'db-curl', setIndex: i, weightLb: 20, reps: 12, completedAt: 25 + i });
    }
    state = completeSession(state, `${MON}#2`, 40);
    expect(lastPerformance(state.sessions, 'db-curl')?.sets.map((s) => s.reps)).toEqual([12, 12, 12]);
    const edited = editSet(state, `${MON}#2`, 'db-curl', 1, { reps: 9 });
    expect(edited.sessions[`${MON}#2`].sets.find((s) => s.setIndex === 1)).toMatchObject({ reps: 9, edited: true });
    expect(edited.sessions[MON]).toBe(state.sessions[MON]);
    expect(edited.rotation).toBe(state.rotation);
  });

  it('an unfinished extra from a past day is finished, or dropped when empty', () => {
    let withSets = startExtraSession(chooseExtra(afterPush(), MON, 'Arms'), MON, 20);
    withSets = logSet(withSets, `${MON}#2`, { exerciseId: 'db-curl', setIndex: 0, weightLb: 20, reps: 10, completedAt: 25 });
    const kept = reconcile(withSets, TUE);
    expect(kept.sessions[`${MON}#2`].completedAt).toBe(25);

    const empty = startExtraSession(chooseExtra(afterPush(), MON, 'Arms'), MON, 20);
    expect(reconcile(empty, TUE).sessions[`${MON}#2`]).toBeUndefined();
  });

  it('a pending extra choice does not carry over to tomorrow', () => {
    const state = chooseExtra(afterPush(), MON, 'Core');
    expect(reconcile(state, TUE).extra).toBeNull();
  });
});

describe('today-only workout length', () => {
  const base = defaultState(MON);
  const slot = buildSchedule(base, MON, 1)[0];

  it('changes how many exercises today\'s plan has', () => {
    const short = planFor(setTodayMinutes(base, MON, 20), slot);
    const long = planFor(setTodayMinutes(base, MON, 80), slot);
    expect(short.exercises.length).toBeLessThan(long.exercises.length);
    expect(short.estMinutes).toBeLessThanOrEqual(23);
  });

  it('leaves the default length in Set-up alone', () => {
    const state = setTodayMinutes(base, MON, 20);
    expect(state.settings.targetMinutes).toBe(45);
    expect(state.settings).toBe(base.settings);
  });

  it('only applies to that date, and is cleared the next day', () => {
    const state = setTodayMinutes(base, MON, 20);
    const tomorrow = buildSchedule(state, MON, 7).find((s) => s.date === TUE)!;
    expect(planFor(state, tomorrow).exercises.length).toBe(planFor(base, tomorrow).exercises.length);
    expect(reconcile(state, TUE).minutes).toBeNull();
  });

  it('applies to an extra workout chosen the same day', () => {
    const done = setTodayMinutes(afterPush(), MON, 20);
    const short = planFor(done, { date: MON, type: 'Pull', occurrence: 0 });
    const normal = planFor(afterPush(), { date: MON, type: 'Pull', occurrence: 0 });
    expect(short.exercises.length).toBeLessThan(normal.exercises.length);
  });

  it('is what the started session snapshots', () => {
    const state = startSession(setTodayMinutes(base, MON, 20), MON, 1);
    expect(state.sessions[MON].planned.length).toBe(planFor(setTodayMinutes(base, MON, 20), slot).exercises.length);
  });
});
