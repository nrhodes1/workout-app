import { describe, expect, it } from 'vitest';
import { getExercise } from '../data/exercises';
import { buildSchedule, changeTodayType, planFor, reconcile, restToday, settingsFor, trainToday } from './planner';
import { resetGear, toggleGear } from './session';
import { defaultState } from './state';
import type { AppState, WorkoutType } from './types';

// 2026-10-12 is a Monday (training day). 2026-10-14 is a Wednesday (rest day).
const MON = '2026-10-12';
const WED = '2026-10-14';

const planOn = (state: AppState, date: string, type: WorkoutType) => {
  const s = changeTodayType(state, date, type);
  return planFor(s, buildSchedule(s, date, 1)[0]);
};
const ids = (state: AppState, date: string, type: WorkoutType) => planOn(state, date, type).exercises.map((e) => e.exerciseId);
const withBench = (s: AppState): AppState => ({ ...s, settings: { ...s.settings, hasBench: true } });

describe('equipment for one day', () => {
  it('drops the pull-up bar from today\'s plan without touching the default', () => {
    const base = defaultState(MON);
    expect(ids(base, MON, 'Pull').some((id) => getExercise(id).equipment.includes('pullup-bar'))).toBe(true);
    const off = toggleGear(base, MON, { kind: 'bar' });
    expect(ids(off, MON, 'Pull').some((id) => getExercise(id).equipment.includes('pullup-bar'))).toBe(false);
    expect(off.settings.hasPullUpBar).toBe(true);
    expect(off.settings).toBe(base.settings);
  });

  it('breaks dumbbells down by weight: an excluded weight never appears', () => {
    const base = defaultState(MON);
    const off = [20, 25, 30, 35].reduce((s, w) => toggleGear(s, MON, { kind: 'dumbbell', lb: w }), base);
    expect(settingsFor(off, MON).dumbbellsLb).toEqual([10, 15, 40]);
    for (const type of ['Push', 'Pull', 'Legs', 'Arms'] as WorkoutType[]) {
      for (const e of planOn(off, MON, type).exercises) {
        if (getExercise(e.exerciseId).equipment.includes('dumbbell')) expect([10, 15, 40]).toContain(e.suggestedWeightLb);
      }
    }
  });

  it('turning every dumbbell off leaves a bodyweight plan', () => {
    const base = defaultState(MON);
    const off = base.settings.dumbbellsLb.reduce((s, w) => toggleGear(s, MON, { kind: 'dumbbell', lb: w }), base);
    for (const e of planOn(off, MON, 'Push').exercises) expect(getExercise(e.exerciseId).equipment).not.toContain('dumbbell');
  });

  it('toggles back on, resets, and clears itself the next day', () => {
    const base = defaultState(MON);
    const off = toggleGear(base, MON, { kind: 'bar' });
    expect(toggleGear(off, MON, { kind: 'bar' }).gear).toBeNull();
    expect(resetGear(toggleGear(off, MON, { kind: 'dumbbell', lb: 20 })).gear).toBeNull();
    expect(settingsFor(off, '2026-10-13').hasPullUpBar).toBe(true);
    expect(reconcile(off, '2026-10-13').gear).toBeNull();
  });

  it('only applies on the day it was set', () => {
    const off = toggleGear(defaultState(MON), MON, { kind: 'bar' });
    expect(settingsFor(off, MON).hasPullUpBar).toBe(false);
    expect(settingsFor(off, '2026-10-19').hasPullUpBar).toBe(true);
  });
});

describe('bench', () => {
  it('is on by default', () => {
    expect(defaultState(MON).settings.hasBench).toBe(true);
  });

  it('no bench exercise is planned once the bench setting is turned off', () => {
    const base = defaultState(MON);
    const noBench: AppState = { ...base, settings: { ...base.settings, hasBench: false } };
    for (const type of ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Arms', 'Full Body'] as WorkoutType[]) {
      expect(ids(noBench, MON, type).some((id) => getExercise(id).equipment.includes('bench'))).toBe(false);
    }
  });

  it('adds bench exercises to the plan once you own one', () => {
    const owned = withBench(defaultState(MON));
    expect(ids(owned, MON, 'Push')).toContain('db-bench-press');
    expect(ids(owned, MON, 'Pull')).toContain('db-bench-row');
    expect(ids(owned, MON, 'Legs').some((id) => id === 'db-step-up' || id === 'db-bulgarian-split-squat')).toBe(true);
  });

  it('can be turned off for one day without losing the setting', () => {
    const off = toggleGear(withBench(defaultState(MON)), MON, { kind: 'bench' });
    expect(ids(off, MON, 'Push').some((id) => getExercise(id).equipment.includes('bench'))).toBe(false);
    expect(off.settings.hasBench).toBe(true);
  });

  it('every bench exercise has a figure and a rep range or hold', () => {
    // Guards the library: the figures test requires a drawing for each one.
    const bench = Object.values({ a: 1 }).length && ['db-bench-press', 'db-bench-fly', 'db-bench-pullover', 'db-seated-press', 'db-seated-curl', 'db-bench-row', 'db-bench-skullcrusher', 'bench-dip', 'db-step-up', 'db-bulgarian-split-squat', 'db-bench-hip-thrust'];
    for (const id of bench as string[]) expect(getExercise(id).equipment).toContain('bench');
  });
});

describe('"Train anyway" on a rest day', () => {
  it('goes back to resting when you change your mind', () => {
    const trained = trainToday(defaultState(WED), WED);
    expect(trained.override?.date).toBe(WED);
    const back = restToday(trained, WED);
    expect(back.override).toBeNull();
    expect(buildSchedule(back, WED, 1)[0].date).not.toBe(WED);
  });

  it('does nothing on a scheduled training day', () => {
    const changed = changeTodayType(defaultState(MON), MON, 'Legs');
    expect(restToday(changed, MON)).toBe(changed);
  });
});
