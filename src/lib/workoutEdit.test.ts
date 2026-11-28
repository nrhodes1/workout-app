import { describe, expect, it } from 'vitest';
import { EXERCISES, dumbbellCount, getExercise, weightUnit } from '../data/exercises';
import { exercisesForType, weightLabel } from './builder';
import { CHEER_COUNT, cheerFor } from './cheer';
import { addExercise, completeSession, logSet, removeExercise, replaceExercise, sessionVolume, setCursor, startSession } from './session';
import { defaultState, normalizeSettings } from './state';
import { ALL_TYPES, type AppState, type LoggedSet } from './types';

const MON = '2026-10-12';

const set = (exerciseId: string, setIndex: number, weightLb: number, reps: number): LoggedSet => ({ exerciseId, setIndex, weightLb, reps, completedAt: 100 + setIndex });

function started(): AppState {
  return startSession(defaultState(MON), MON, 1);
}

describe('weight meaning and volume', () => {
  it('counts a pair of dumbbells twice and a single dumbbell once', () => {
    expect(dumbbellCount(getExercise('db-bench-press'))).toBe(2);
    expect(weightUnit(getExercise('db-bench-press'))).toBe('lb each');
    expect(dumbbellCount(getExercise('db-goblet-squat'))).toBe(1);
    expect(weightUnit(getExercise('db-goblet-squat'))).toBe('lb total');
    expect(dumbbellCount(getExercise('pushup'))).toBe(0);
    expect(weightLabel('db-bench-press', 35)).toBe('35 lb each');
    expect(weightLabel('db-goblet-squat', 35)).toBe('35 lb total');
    expect(weightLabel('pushup', 0)).toBeNull();
  });

  it('tallies volume from total weight moved', () => {
    let state = started();
    state = logSet(state, MON, set('db-bench-press', 0, 30, 10)); // 2 x 30 x 10
    state = logSet(state, MON, set('db-goblet-squat', 0, 40, 10)); // 40 x 10
    expect(sessionVolume(state.sessions[MON])).toBe(600 + 400);
  });

  it('counts bodyweight work once a body weight is set, and held exercises never', () => {
    let state = started();
    state = logSet(state, MON, set('pushup', 0, 0, 10));
    state = logSet(state, MON, { exerciseId: 'plank', setIndex: 0, weightLb: 0, seconds: 60, completedAt: 1 });
    expect(sessionVolume(state.sessions[MON])).toBe(0);
    expect(sessionVolume(state.sessions[MON], 200)).toBe(Math.round(200 * 0.64 * 10));
  });

  it('keeps a sensible body weight setting', () => {
    const base = defaultState(MON).settings;
    expect(normalizeSettings(base).bodyWeightLb).toBeNull();
    expect(normalizeSettings({ ...base, bodyWeightLb: 182.3 }).bodyWeightLb).toBe(182.5);
    expect(normalizeSettings({ ...base, bodyWeightLb: -5 }).bodyWeightLb).toBeNull();
    expect(normalizeSettings({ ...base, bodyWeightLb: Number.NaN }).bodyWeightLb).toBeNull();
    expect(normalizeSettings({ ...base, bodyWeightLb: 9999 }).bodyWeightLb).toBe(700);
  });
});

describe('exercise lists by type', () => {
  it('every exercise belongs to at least one type', () => {
    const covered = new Set(ALL_TYPES.flatMap((t) => exercisesForType(t).map((e) => e.id)));
    expect(EXERCISES.filter((e) => !covered.has(e.id)).map((e) => e.id)).toEqual([]);
  });

  it('a push list holds push exercises and no leg exercises', () => {
    const ids = exercisesForType('Push').map((e) => e.id);
    expect(ids).toContain('db-bench-press');
    expect(ids).not.toContain('db-goblet-squat');
  });
});

describe('editing the workout in progress', () => {
  it('removes an unstarted exercise and keeps the screen on the same one', () => {
    const state = setCursor(started(), MON, 2);
    const before = state.sessions[MON].planned;
    const afterEarlier = removeExercise(state, MON, 0);
    expect(afterEarlier.sessions[MON].planned).toHaveLength(before.length - 1);
    expect(afterEarlier.sessions[MON].cursor).toBe(1); // still on the same exercise
    const afterLater = removeExercise(state, MON, 4);
    expect(afterLater.sessions[MON].cursor).toBe(2);
    const afterCurrent = removeExercise(state, MON, 2);
    expect(afterCurrent.sessions[MON].planned[2].exerciseId).toBe(before[3].exerciseId);
    expect(afterCurrent.sessions[MON].cursor).toBe(2);
  });

  it('will not remove or replace an exercise that has sets logged', () => {
    let state = started();
    const first = state.sessions[MON].planned[0].exerciseId;
    state = logSet(state, MON, set(first, 0, 20, 10));
    expect(removeExercise(state, MON, 0)).toBe(state);
    expect(replaceExercise(state, MON, 0, 'db-arnold-press')).toBe(state);
  });

  it('replaces with any other exercise, but never makes a duplicate', () => {
    const state = started();
    const plan = state.sessions[MON].planned;
    const next = replaceExercise(state, MON, 1, 'wide-pushup');
    expect(next.sessions[MON].planned[1].exerciseId).toBe('wide-pushup');
    expect(next.sessions[MON].planned[1].sets).toBe(plan[1].sets);
    expect(replaceExercise(state, MON, 1, plan[0].exerciseId)).toBe(state);
  });

  it('adds an exercise at the end, once', () => {
    const state = started();
    const n = state.sessions[MON].planned.length;
    const added = addExercise(state, MON, 'db-curl');
    expect(added.sessions[MON].planned).toHaveLength(n + 1);
    const entry = added.sessions[MON].planned[n];
    expect(entry.exerciseId).toBe('db-curl');
    expect(entry.sets).toBe(3);
    expect(entry.repTarget).toBeGreaterThan(0);
    expect(entry.suggestedWeightLb).toBeGreaterThan(0);
    expect(addExercise(added, MON, 'db-curl')).toBe(added);
  });

  it('a finished workout can still be completed after edits', () => {
    let state = addExercise(started(), MON, 'db-curl');
    state = logSet(state, MON, set('db-curl', 0, 20, 10));
    expect(completeSession(state, MON, 5).sessions[MON].completedAt).toBe(5);
  });
});

describe('finish cheers', () => {
  it('varies by workout and is stable for one', () => {
    const seen = new Set(Array.from({ length: CHEER_COUNT }, (_, i) => cheerFor(i * 1000)));
    expect(seen.size).toBe(CHEER_COUNT);
    expect(cheerFor(123456789)).toBe(cheerFor(123456789));
    expect(cheerFor(0)).toBe('Nicely done!');
  });
});
