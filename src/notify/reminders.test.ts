import { describe, expect, it } from 'vitest';
import { GRACE_MINUTES, addDays, dueReminders, localNow, parseTime, type ReminderRow } from '../../supabase/functions/_shared/reminders';

const base: ReminderRow = {
  evening_on: true,
  evening_time: '20:00',
  morning_on: true,
  morning_time: '07:30',
  timezone: 'America/New_York',
  plan: [
    { date: '2026-10-15', type: 'Push', minutes: 45 },
    { date: '2026-10-17', type: 'Pull', minutes: 45 },
  ],
  last_evening_for: null,
  last_morning_for: null,
};

/** A UTC instant for a New York wall-clock time (EDT is UTC-4 in October). */
const ny = (date: string, hhmm: string) => new Date(`${date}T${hhmm}:00-04:00`);

describe('time helpers', () => {
  it('parses HH:MM and rejects nonsense', () => {
    expect(parseTime('20:00')).toBe(1200);
    expect(parseTime('07:30')).toBe(450);
    expect(parseTime('7:05')).toBe(425);
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('9:75')).toBeNull();
    expect(parseTime('soon')).toBeNull();
  });

  it('reads the local date and time in the user\'s zone, not the server\'s', () => {
    // 03:30 UTC on the 16th is still the evening of the 15th in New York.
    expect(localNow(new Date('2026-10-16T00:30:00Z'), 'America/New_York')).toEqual({ date: '2026-10-15', minutes: 20 * 60 + 30 });
    expect(localNow(new Date('2026-10-16T00:30:00Z'), 'Asia/Tokyo')).toEqual({ date: '2026-10-16', minutes: 9 * 60 + 30 });
  });

  it('falls back to UTC for a zone it does not know', () => {
    expect(localNow(new Date('2026-10-15T12:00:00Z'), 'Not/AZone')).toEqual({ date: '2026-10-15', minutes: 720 });
  });

  it('adds days across month ends', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('night-before reminder', () => {
  it('goes out at the chosen time when tomorrow has a workout', () => {
    const due = dueReminders(base, ny('2026-10-14', '20:05'));
    expect(due).toEqual([{ kind: 'evening', forDate: '2026-10-15', title: 'Tomorrow: Push', body: 'About 45 min. Open the app to see the plan.' }]);
  });

  it('waits until the time has come', () => {
    expect(dueReminders(base, ny('2026-10-14', '19:55'))).toEqual([]);
  });

  it('is skipped when tomorrow is a rest day', () => {
    expect(dueReminders(base, ny('2026-10-15', '20:05'))).toEqual([]); // 16th has no entry
  });

  it('is not sent twice for the same workout', () => {
    const sent = { ...base, last_evening_for: '2026-10-15' };
    expect(dueReminders(sent, ny('2026-10-14', '20:20'))).toEqual([]);
  });

  it('is not sent hours late', () => {
    const late = ny('2026-10-14', '20:00').getTime() + (GRACE_MINUTES + 5) * 60_000;
    expect(dueReminders(base, new Date(late))).toEqual([]);
  });

  it('respects a different chosen time and being switched off', () => {
    expect(dueReminders({ ...base, evening_time: '18:30' }, ny('2026-10-14', '18:40'))).toHaveLength(1);
    expect(dueReminders({ ...base, evening_time: '18:30' }, ny('2026-10-14', '20:05'))).toHaveLength(1); // 95 minutes after: still inside the two-hour window
    expect(dueReminders({ ...base, evening_time: '18:30' }, ny('2026-10-14', '20:35'))).toEqual([]); // 125 minutes after: too late
    expect(dueReminders({ ...base, evening_on: false }, ny('2026-10-14', '20:05'))).toEqual([]);
  });
});

describe('morning reminder', () => {
  it('goes out on the day of a workout', () => {
    const due = dueReminders(base, ny('2026-10-15', '07:35'));
    expect(due).toEqual([{ kind: 'morning', forDate: '2026-10-15', title: 'Today: Push', body: 'About 45 min. Ready when you are.' }]);
  });

  it('is skipped when the workout is gone from the plan (done, or moved)', () => {
    const moved = { ...base, plan: [{ date: '2026-10-17', type: 'Pull', minutes: 45 }] };
    expect(dueReminders(moved, ny('2026-10-15', '07:35'))).toEqual([]);
  });

  it('is not sent twice and can be switched off', () => {
    expect(dueReminders({ ...base, last_morning_for: '2026-10-15' }, ny('2026-10-15', '07:40'))).toEqual([]);
    expect(dueReminders({ ...base, morning_on: false }, ny('2026-10-15', '07:40'))).toEqual([]);
  });

  it('works without a minutes estimate', () => {
    const noMinutes = { ...base, plan: [{ date: '2026-10-15', type: 'Legs' }] };
    expect(dueReminders(noMinutes, ny('2026-10-15', '07:35'))[0].body).toBe('Ready when you are.');
  });
});

describe('both on the same run', () => {
  it('can send a morning and an evening reminder together if the times are close', () => {
    const row = { ...base, morning_time: '20:00', plan: [{ date: '2026-10-15', type: 'Push', minutes: 45 }, { date: '2026-10-16', type: 'Pull', minutes: 45 }] };
    const kinds = dueReminders(row, ny('2026-10-15', '20:10')).map((d) => `${d.kind}:${d.forDate}`);
    expect(kinds).toEqual(['evening:2026-10-16', 'morning:2026-10-15']);
  });

  it('uses each user\'s own zone, so one run serves everyone', () => {
    const tokyo = { ...base, timezone: 'Asia/Tokyo', plan: [{ date: '2026-10-16', type: 'Push', minutes: 45 }] };
    // 20:05 on the 15th in Tokyo is 11:05 UTC; the same instant is mid-morning in New York.
    const instant = new Date('2026-10-15T11:05:00Z');
    expect(dueReminders(tokyo, instant).map((d) => d.kind)).toEqual(['evening']);
    expect(dueReminders({ ...base, plan: tokyo.plan }, instant)).toEqual([]);
  });
});
