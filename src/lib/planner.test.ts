import { describe, expect, it } from 'vitest';
import { addDays } from './dates';
import {
  buildSchedule,
  changeTodayType,
  dayInfo,
  planFor,
  reconcile,
  skipToday,
  trainToday,
} from './planner';
import { completeSession, startSession } from './session';
import { defaultState, normalizeSettings } from './state';
import type { AppState, Session, WorkoutType } from './types';

// 2026-10-12 is a Monday. Default training days: Mon, Tue, Thu, Sat.
const MON = '2026-10-12';

const fresh = (today = MON): AppState => defaultState(today);

const brief = (state: AppState, today = MON, n = 6) =>
  buildSchedule(state, today, 28)
    .slice(0, n)
    .map((s) => `${s.date.slice(5)} ${s.type}`);

describe('schedule generation', () => {
  it('lays the rotation onto training-day slots starting today', () => {
    expect(brief(fresh())).toEqual([
      '10-12 Push',
      '10-13 Pull',
      '10-15 Legs',
      '10-17 Push',
      '10-19 Pull',
      '10-20 Legs',
    ]);
  });

  it('starts at the next slot when today is not a training day', () => {
    const wed = '2026-10-14';
    expect(brief(fresh(wed), wed, 2)).toEqual(['10-15 Push', '10-17 Pull']);
  });

  it('is regenerated from the pointer, with no stored schedule', () => {
    const state = { ...fresh(), rotation: { ...fresh().rotation, pointer: 2 } };
    expect(brief(state, MON, 3)).toEqual(['10-12 Legs', '10-13 Push', '10-15 Pull']);
  });
});

describe('Not today (skip)', () => {
  it('pushes the skipped workout to the next slot and shifts everything after it', () => {
    const skipped = skipToday(fresh(), MON);
    expect(skipped.rescheduled[MON]).toBe('Push');
    expect(skipped.rotation.pointer).toBe(0);
    expect(brief(skipped)).toEqual([
      '10-13 Push',
      '10-15 Pull',
      '10-17 Legs',
      '10-19 Push',
      '10-20 Pull',
      '10-22 Legs',
    ]);
  });

  it('marks the day as rescheduled on the calendar', () => {
    const skipped = skipToday(fresh(), MON);
    expect(dayInfo(skipped, MON, MON, buildSchedule(skipped, MON)).status).toBe('rescheduled');
  });

  it('leaves completed history untouched', () => {
    let state = startSession(fresh(), MON, 1);
    state = completeSession(state, MON, 2);
    const tue = '2026-10-13';
    const before = state.sessions[MON];
    const after = skipToday(state, tue);
    expect(after.sessions[MON]).toBe(before);
    expect(after.rescheduled[tue]).toBe('Pull');
    expect(brief(after, tue, 2)).toEqual(['10-15 Pull', '10-17 Legs']);
  });

  it('stacks: skipping on consecutive training days keeps moving the same workout', () => {
    let state = skipToday(fresh(), MON);
    state = skipToday(state, '2026-10-13');
    // Tue is now rescheduled too; Push stays first in line for Thursday.
    expect(brief(state, '2026-10-13', 2)).toEqual(['10-15 Push', '10-17 Pull']);
  });
});

describe('changing today\'s type', () => {
  it('sets today and continues the rotation after the chosen type', () => {
    const state = changeTodayType(fresh(), MON, 'Legs');
    expect(brief(state, MON, 4)).toEqual(['10-12 Legs', '10-13 Push', '10-15 Pull', '10-17 Legs']);
  });

  it('works for extra types without consuming a rotation workout', () => {
    const state = changeTodayType(fresh(), MON, 'Upper');
    expect(brief(state, MON, 3)).toEqual(['10-12 Upper', '10-13 Push', '10-15 Pull']);
  });

  it('advances the pointer past the chosen type once completed', () => {
    let state = changeTodayType(fresh(), MON, 'Pull');
    state = completeSession(startSession(state, MON, 1), MON, 2);
    expect(state.rotation.pointer).toBe(2);
    expect(brief(state, MON, 2)).toEqual(['10-13 Legs', '10-15 Push']);
  });

  it('generates a plan for every type without errors', () => {
    const types: WorkoutType[] = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Arms', 'Core', 'Full Body'];
    for (const type of types) {
      const state = changeTodayType(fresh(), MON, type);
      const slot = buildSchedule(state, MON, 7)[0];
      const plan = planFor(state, slot);
      expect(plan.type).toBe(type);
      expect(plan.exercises.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('lets a rest day be trained, then continues on the normal slots', () => {
    const wed = '2026-10-14';
    const state = trainToday(fresh(wed), wed);
    expect(brief(state, wed, 3)).toEqual(['10-14 Push', '10-15 Pull', '10-17 Legs']);
  });
});

describe('missed days', () => {
  it('records scheduled days with no log as missed and keeps the workout in line', () => {
    const state = reconcile({ ...fresh('2026-10-11'), lastReconciled: '2026-10-11' }, '2026-10-14');
    expect(state.missed['2026-10-12']).toBe('Push');
    expect(state.missed['2026-10-13']).toBe('Push');
    expect(state.missed['2026-10-14']).toBeUndefined(); // Wednesday is not a training day
    expect(state.rotation.pointer).toBe(0);
    expect(brief(state, '2026-10-14', 2)).toEqual(['10-15 Push', '10-17 Pull']);
  });

  it('does not mark days the user rescheduled or completed', () => {
    let state = fresh();
    state = completeSession(startSession(state, MON, 1), MON, 2);
    state = skipToday(state, '2026-10-13');
    const out = reconcile(state, '2026-10-14');
    expect(out.missed['2026-10-12']).toBeUndefined();
    expect(out.missed['2026-10-13']).toBeUndefined();
  });

  it('shows missed on the calendar', () => {
    const state = reconcile({ ...fresh('2026-10-11') }, '2026-10-14');
    const info = dayInfo(state, '2026-10-12', '2026-10-14', buildSchedule(state, '2026-10-14'));
    expect(info.status).toBe('missed');
  });

  it('finishes a half-done workout from a past day instead of losing it', () => {
    let state = startSession(fresh(), MON, 1);
    const session: Session = {
      ...state.sessions[MON],
      sets: [{ exerciseId: 'pushup', setIndex: 0, weightLb: 0, reps: 10, completedAt: 5 }],
    };
    state = { ...state, sessions: { [MON]: session } };
    const out = reconcile(state, '2026-10-13');
    expect(out.sessions[MON].completedAt).toBe(5);
    expect(out.rotation.pointer).toBe(1);
  });

  it('is idempotent', () => {
    const once = reconcile(fresh('2026-10-11'), '2026-10-14');
    expect(reconcile(once, '2026-10-14')).toBe(once);
  });
});

describe('days per week', () => {
  it('regenerates onto the new weekdays', () => {
    const state: AppState = {
      ...fresh(),
      settings: normalizeSettings({ ...fresh().settings, trainingWeekdays: [1, 3, 5] }),
    };
    expect(state.settings.daysPerWeek).toBe(3);
    expect(brief(state, MON, 5)).toEqual(['10-12 Push', '10-14 Pull', '10-16 Legs', '10-19 Push', '10-21 Pull']);
  });

  it('supports six days a week', () => {
    const state: AppState = {
      ...fresh(),
      settings: normalizeSettings({ ...fresh().settings, trainingWeekdays: [1, 2, 3, 4, 5, 6] }),
    };
    const week = buildSchedule(state, MON, 6);
    expect(week.map((s) => s.type)).toEqual(['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs']);
  });

  it('does not touch completed days when settings change', () => {
    let state = completeSession(startSession(fresh(), MON, 1), MON, 2);
    const done = state.sessions[MON];
    state = { ...state, settings: normalizeSettings({ ...state.settings, trainingWeekdays: [3, 5] }) };
    expect(state.sessions[MON]).toBe(done);
    expect(dayInfo(state, MON, addDays(MON, 1), buildSchedule(state, addDays(MON, 1))).status).toBe('completed');
  });
});

describe('equipment', () => {
  it('only plans exercises possible with saved equipment', () => {
    const base = fresh();
    const noBar: AppState = { ...base, settings: { ...base.settings, hasPullUpBar: false } };
    const noDb: AppState = { ...base, settings: { ...base.settings, dumbbellsLb: [] } };
    for (const state of [noBar, noDb]) {
      for (const type of ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Arms', 'Core', 'Full Body'] as WorkoutType[]) {
        const s = changeTodayType(state, MON, type);
        const plan = planFor(s, buildSchedule(s, MON, 1)[0]);
        expect(plan.exercises.length).toBeGreaterThan(0);
        for (const p of plan.exercises) {
          const id = p.exerciseId;
          if (state === noBar) expect(['pullup', 'chinup', 'wide-pullup', 'neutral-pullup', 'hanging-knee-raise', 'hanging-leg-raise']).not.toContain(id);
          if (state === noDb) expect(id.startsWith('db-') || id === 'russian-twist').toBe(false);
        }
      }
    }
  });

  it('sizes workouts to the target length', () => {
    const base = fresh();
    const short = planFor({ ...base, settings: { ...base.settings, targetMinutes: 25 } }, buildSchedule(base, MON, 1)[0]);
    const long = planFor({ ...base, settings: { ...base.settings, targetMinutes: 75 } }, buildSchedule(base, MON, 1)[0]);
    expect(short.exercises.length).toBeLessThan(long.exercises.length);
    expect(short.estMinutes).toBeLessThanOrEqual(28);
  });

  it('rotates exercises between sessions of the same type', () => {
    const state = fresh();
    const sched = buildSchedule(state, MON, 28).filter((s) => s.type === 'Push');
    const a = planFor(state, sched[0]).exercises.map((e) => e.exerciseId).join();
    const b = planFor(state, sched[1]).exercises.map((e) => e.exerciseId).join();
    expect(a).not.toBe(b);
  });
});
