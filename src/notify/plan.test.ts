import { describe, expect, it } from 'vitest';
import { dueReminders } from '../../supabase/functions/_shared/reminders';
import { changeTodayType, skipToday } from '../lib/planner';
import { completeSession, logSet, startSession } from '../lib/session';
import { DEFAULT_REMINDERS, defaultState, normalizeReminders, parseImport } from '../lib/state';
import { PLAN_DAYS, upcomingPlan } from './plan';
import { urlBase64ToUint8Array } from './push';

// 2026-10-12 is a Monday. Default training days: Mon, Tue, Thu, Sat.
const MON = '2026-10-12';

describe('upcomingPlan', () => {
  it('lists the next two weeks of workouts with their type and length', () => {
    const plan = upcomingPlan(defaultState(MON), MON);
    expect(plan.slice(0, 4).map((p) => `${p.date} ${p.type}`)).toEqual(['2026-10-12 Push', '2026-10-13 Pull', '2026-10-15 Legs', '2026-10-17 Push']);
    expect(plan.every((p) => p.minutes === 45)).toBe(true);
    expect(plan[plan.length - 1].date <= '2026-10-26').toBe(true);
    expect(PLAN_DAYS).toBe(14);
  });

  it('drops today once the workout is done, so no morning reminder goes out for it', () => {
    let s = startSession(defaultState(MON), MON, 1);
    s = logSet(s, MON, { exerciseId: 'pushup', setIndex: 0, weightLb: 0, reps: 10, completedAt: 2 });
    s = completeSession(s, MON, 3);
    expect(upcomingPlan(s, MON).map((p) => p.date)[0]).toBe('2026-10-13');
  });

  it('follows "Not today": the skipped workout moves to the next day', () => {
    const plan = upcomingPlan(skipToday(defaultState(MON), MON), MON);
    expect(plan[0]).toMatchObject({ date: '2026-10-13', type: 'Push' });
  });

  it('follows a type change for today and the length chosen for today', () => {
    const s = { ...changeTodayType(defaultState(MON), MON, 'Legs'), minutes: { date: MON, value: 30 } };
    expect(upcomingPlan(s, MON)[0]).toMatchObject({ date: MON, type: 'Legs', minutes: 30 });
    expect(upcomingPlan(s, MON)[1].minutes).toBe(45); // only today is shortened
  });

  it('is exactly what the reminder logic needs: a night-before message for tomorrow', () => {
    const plan = upcomingPlan(defaultState(MON), MON);
    const row = { evening_on: true, evening_time: '20:00', morning_on: true, morning_time: '07:30', timezone: 'UTC', plan, last_evening_for: null, last_morning_for: null };
    const due = dueReminders(row, new Date('2026-10-12T20:10:00Z'));
    expect(due.map((d) => d.title)).toEqual(['Tomorrow: Pull']);
  });
});

describe('reminder preferences', () => {
  it('start on, at 8:00 pm the night before and 7:30 am the day of', () => {
    expect(defaultState(MON).reminders).toEqual({ evening: { on: true, time: '20:00' }, morning: { on: true, time: '07:30' } });
  });

  it('repair themselves when saved data is missing or damaged', () => {
    expect(normalizeReminders(undefined)).toEqual(DEFAULT_REMINDERS);
    expect(normalizeReminders({ evening: { on: false, time: '25:99' }, morning: { on: true, time: '6:15' } })).toEqual({
      evening: { on: false, time: '20:00' },
      morning: { on: true, time: '06:15' },
    });
  });

  it('survive a backup round trip, and old backups without them still import', () => {
    const custom = { ...defaultState(MON), updatedAt: 5, reminders: { evening: { on: true, time: '19:15' }, morning: { on: false, time: '08:00' } } };
    expect(parseImport(JSON.stringify(custom)).reminders).toEqual(custom.reminders);
    const { reminders: _dropped, ...old } = custom;
    void _dropped;
    expect(parseImport(JSON.stringify(old)).reminders).toEqual(DEFAULT_REMINDERS);
  });
});

describe('push key decoding', () => {
  it('turns the URL-safe base64 public key into bytes', () => {
    // 65 bytes, as a real P-256 public key: 0x04 then 64 more.
    const bytes = Uint8Array.from({ length: 65 }, (_, i) => (i === 0 ? 4 : i * 3));
    const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const out = urlBase64ToUint8Array(b64);
    expect(out.length).toBe(65);
    expect(Array.from(out)).toEqual(Array.from(bytes));
  });
});
