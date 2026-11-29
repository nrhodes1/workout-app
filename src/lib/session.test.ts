import { describe, expect, it } from 'vitest';
import { buildSchedule, skipToday } from './planner';
import { MAX_JUMP_LB, isLargeJump, suggest } from './progression';
import { completeSession, deleteSession, editSet, logSet, sessionVolume, setVolume, startSession } from './session';
import { defaultState } from './state';
import { getExercise, sideUnit, weightUnit } from '../data/exercises';
import type { AppState, LoggedSet } from './types';

const MON = '2026-10-12';
const TUE = '2026-10-13';
const ex = getExercise('db-curl'); // 8-12 reps

function set(index: number, reps: number, weightLb: number, exerciseId = ex.id): LoggedSet {
  return { exerciseId, setIndex: index, weightLb, reps, completedAt: 100 + index };
}

/** A completed Monday session with three curl sets. */
function withCurls(reps: number[], weight = 20): AppState {
  let state = startSession(defaultState(MON), MON, 1);
  const session = state.sessions[MON];
  state = {
    ...state,
    sessions: {
      [MON]: { ...session, planned: [{ exerciseId: ex.id, sets: 3, repTarget: 10, suggestedWeightLb: weight }] },
    },
  };
  reps.forEach((r, i) => (state = logSet(state, MON, set(i, r, weight))));
  return completeSession(state, MON, 999);
}

const DUMBBELLS = [10, 15, 20, 25, 30, 35, 40];

describe('progression', () => {
  it('starts from a conservative default snapped to owned dumbbells', () => {
    const s = suggest(ex, {}, [10, 15]);
    expect(s.weightLb).toBe(15);
  });

  it('suggests the next heavier owned dumbbell when every set hits the top', () => {
    const state = withCurls([12, 12, 12]);
    const s = suggest(ex, state.sessions, DUMBBELLS);
    expect(s.weightLb).toBe(25);
    expect(s.repTarget).toBe(8);
  });

  it('holds the weight when any set falls short of the top of the range', () => {
    const state = withCurls([12, 12, 11]);
    const s = suggest(ex, state.sessions, DUMBBELLS);
    expect(s.weightLb).toBe(20);
    expect(s.repTarget).toBe(12);
  });

  it('keeps the weight and suggests tempo or extra reps for a big jump', () => {
    const state = withCurls([12, 12, 12], 15);
    const s = suggest(ex, state.sessions, [10, 15, 30]);
    expect(s.weightLb).toBe(15);
    expect(s.repTarget).toBeGreaterThan(12);
    expect(s.note).toMatch(/tempo|lowering/i);
    expect(isLargeJump(15, 30)).toBe(true);
    expect(isLargeJump(25, 30)).toBe(false);
    expect(MAX_JUMP_LB).toBeGreaterThan(5);
  });

  it('only counts completed sessions', () => {
    let state = startSession(defaultState(MON), MON, 1);
    state = logSet(state, MON, set(0, 12, 20));
    expect(suggest(ex, state.sessions, DUMBBELLS).weightLb).toBe(20); // default, not 25
  });

  it('adds time to timed holds only when every set was held in full', () => {
    const plank = getExercise('plank');
    const base = startSession(defaultState(MON), MON, 1);
    const mk = (secs: number[]) => {
      let s: AppState = {
        ...base,
        sessions: { [MON]: { ...base.sessions[MON], planned: [{ exerciseId: 'plank', sets: 3, seconds: 60, suggestedWeightLb: 0 }] } },
      };
      secs.forEach((x, i) => {
        s = logSet(s, MON, { exerciseId: 'plank', setIndex: i, weightLb: 0, seconds: x, targetSeconds: 60, completedAt: i });
      });
      return completeSession(s, MON, 99);
    };
    expect(suggest(plank, mk([60, 60, 60]).sessions, DUMBBELLS).seconds).toBe(65);
    expect(suggest(plank, mk([60, 60, 42]).sessions, DUMBBELLS).seconds).toBe(60);
  });
});

describe('set editing', () => {
  it('updates the log and the derived volume', () => {
    const state = withCurls([10, 10, 10]);
    expect(sessionVolume(state.sessions[MON])).toBe(1200); // 3 sets x 10 reps x a pair of 20 lb dumbbells
    const edited = editSet(state, MON, ex.id, 2, { reps: 8 });
    expect(sessionVolume(edited.sessions[MON])).toBe(1120);
    const row = edited.sessions[MON].sets.find((x) => x.setIndex === 2)!;
    expect(row.reps).toBe(8);
    expect(row.edited).toBe(true);
    expect(edited.sessions[MON].sets.find((x) => x.setIndex === 0)!.edited).toBeUndefined();
  });

  it('does not mark a set edited when nothing changed', () => {
    const state = withCurls([10, 10, 10]);
    const same = editSet(state, MON, ex.id, 1, { reps: 10 });
    expect(same.sessions[MON].sets.find((x) => x.setIndex === 1)!.edited).toBeUndefined();
  });

  it('a shortfall created by an edit holds the suggested weight', () => {
    const state = withCurls([12, 12, 12]);
    expect(suggest(ex, state.sessions, DUMBBELLS).weightLb).toBe(25);
    const edited = editSet(state, MON, ex.id, 1, { reps: 9 });
    const s = suggest(ex, edited.sessions, DUMBBELLS);
    expect(s.weightLb).toBe(20);
  });

  it('editing up can earn the increase: suggestions use the corrected numbers', () => {
    const state = withCurls([12, 12, 10]);
    expect(suggest(ex, state.sessions, DUMBBELLS).weightLb).toBe(20);
    const edited = editSet(state, MON, ex.id, 2, { reps: 12 });
    expect(suggest(ex, edited.sessions, DUMBBELLS).weightLb).toBe(25);
  });

  it('editing the weight changes what "last time" is based on', () => {
    const state = withCurls([10, 10, 10], 20);
    const edited = [0, 1, 2].reduce((s, i) => editSet(s, MON, ex.id, i, { weightLb: 25 }), state);
    expect(suggest(ex, edited.sessions, DUMBBELLS).weightLb).toBe(25);
  });

  it('never alters the schedule or rotation', () => {
    let state = withCurls([10, 10, 10]);
    state = skipToday(state, TUE);
    const scheduleBefore = buildSchedule(state, TUE, 28);
    const edited = editSet(state, MON, ex.id, 0, { reps: 6, weightLb: 15 });
    expect(edited.rotation).toBe(state.rotation);
    expect(edited.rescheduled).toBe(state.rescheduled);
    expect(edited.missed).toBe(state.missed);
    expect(edited.override).toBe(state.override);
    expect(edited.settings).toBe(state.settings);
    expect(buildSchedule(edited, TUE, 28)).toEqual(scheduleBefore);
    expect(edited.sessions[MON].completedAt).toBe(state.sessions[MON].completedAt);
  });

  it('edits timed sets by seconds held', () => {
    let state = startSession(defaultState(MON), MON, 1);
    state = logSet(state, MON, { exerciseId: 'plank', setIndex: 0, weightLb: 0, seconds: 60, targetSeconds: 60, completedAt: 1 });
    const edited = editSet(state, MON, 'plank', 0, { seconds: 42 });
    const row = edited.sessions[MON].sets[0];
    expect(row.seconds).toBe(42);
    expect(row.targetSeconds).toBe(60);
    expect(row.edited).toBe(true);
  });
});

describe('deleting a logged workout', () => {
  it('removes it from the log and steps the rotation back onto it', () => {
    const state = withCurls([10, 10, 10]);
    const before = defaultState(MON).rotation.pointer;
    expect(state.rotation.pointer).not.toBe(before);
    const gone = deleteSession(state, MON);
    expect(gone.sessions[MON]).toBeUndefined();
    expect(gone.rotation.pointer).toBe(before);
  });

  it('leaves the rotation alone when a later workout has been done since', () => {
    let state = withCurls([10, 10, 10]);
    const later = { ...state.sessions[MON], date: TUE, completedAt: 5000 };
    state = { ...state, sessions: { ...state.sessions, [TUE]: later }, rotation: { ...state.rotation, pointer: 2 } };
    const gone = deleteSession(state, MON);
    expect(gone.sessions[MON]).toBeUndefined();
    expect(gone.rotation.pointer).toBe(2);
  });

  it('ignores unfinished and unknown workouts', () => {
    const started = startSession(defaultState(MON), MON, 1);
    expect(deleteSession(started, MON)).toBe(started);
    expect(deleteSession(started, 'nope')).toBe(started);
  });
});

describe('one side at a time', () => {
  const set = (exerciseId: string, reps: number, weightLb: number): LoggedSet => ({ exerciseId, setIndex: 0, weightLb, reps, completedAt: 1 });

  it('labels reps per arm, leg or side', () => {
    expect(sideUnit(getExercise('db-one-arm-row'))).toBe('per arm');
    expect(sideUnit(getExercise('db-reverse-lunge'))).toBe('per leg');
    expect(sideUnit(getExercise('bird-dog'))).toBe('per side');
    expect(sideUnit(getExercise('db-bent-row'))).toBe('');
  });

  it('counts both sides in the volume', () => {
    // One dumbbell, 10 reps each arm: 35 x 10 x 2.
    expect(setVolume(set('db-one-arm-row', 10, 35))).toBe(700);
    expect(weightUnit(getExercise('db-one-arm-row'))).toBe('lb');
    // A pair of 20s, 10 reps each leg: 20 x 2 dumbbells x 20 reps.
    expect(setVolume(set('db-reverse-lunge', 10, 20))).toBe(800);
    // Two-sided exercises are unchanged.
    expect(setVolume(set('db-bent-row', 10, 25))).toBe(500);
  });
});
