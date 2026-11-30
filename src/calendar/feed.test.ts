import { describe, expect, it } from 'vitest';
import { buildIcs, escapeText, fold, nextDay } from '../../supabase/functions/_shared/ical';
import { completeSession, logSet, startSession } from '../lib/session';
import { defaultState } from '../lib/state';
import { googleSubscribeUrl } from './CalendarFeedProvider';
import { FEED_AHEAD_DAYS, feedEvents } from './feed';

// 2026-10-12 is a Monday. Default training days: Mon, Tue, Thu, Sat.
const MON = '2026-10-12';

describe('iCalendar writer', () => {
  const now = new Date('2026-11-30T15:04:05Z');

  it('writes all-day events that end the next day', () => {
    const ics = buildIcs([{ uid: 'a@trainer', date: '2026-12-31', title: 'Push workout' }], { name: 'Workouts', now });
    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231\r\n');
    expect(ics).toContain('DTEND;VALUE=DATE:20270101\r\n');
    expect(ics).toContain('DTSTAMP:20261130T150405Z\r\n');
    expect(ics).toContain('SUMMARY:Push workout\r\n');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });

  it('escapes text and folds long lines at 75 bytes', () => {
    expect(escapeText('a, b; c\\d\nnext')).toBe('a\\, b\; c\\\\d\\nnext');
    const folded = fold(`DESCRIPTION:${'x'.repeat(200)}`);
    for (const line of folded.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, '')).toBe(`DESCRIPTION:${'x'.repeat(200)}`);
  });

  it('does not split a multi-byte character when folding', () => {
    const folded = fold(`SUMMARY:${'✓'.repeat(40)}`);
    expect(folded.replace(/\r\n /g, '')).toBe(`SUMMARY:${'✓'.repeat(40)}`);
  });

  it('skips malformed dates and rolls months over', () => {
    expect(buildIcs([{ uid: 'x', date: 'soon', title: 'x' }], { name: 'W', now })).not.toContain('BEGIN:VEVENT');
    expect(nextDay('2026-02-28')).toBe('2026-03-01');
  });
});

describe('workout feed', () => {
  it('lists the planned workouts ahead, with their exercises', () => {
    const events = feedEvents(defaultState(MON), MON);
    expect(events.slice(0, 3).map((e) => `${e.date} ${e.title}`)).toEqual(['2026-10-12 Push workout', '2026-10-13 Pull workout', '2026-10-15 Legs workout']);
    expect(events.every((e) => e.date <= '2026-12-07')).toBe(true); // within FEED_AHEAD_DAYS (56 days on)
    expect(FEED_AHEAD_DAYS).toBe(56);
    expect(events[0].description).toMatch(/^About \d+ min\n\n.+: \d+ × /);
    expect(new Set(events.map((e) => e.uid)).size).toBe(events.length);
  });

  it('shows a finished workout as done, with what was logged, instead of the plan', () => {
    let state = startSession(defaultState(MON), MON, Date.parse('2026-10-12T17:00:00Z'));
    const first = state.sessions[MON].planned[0];
    state = logSet(state, MON, { exerciseId: first.exerciseId, setIndex: 0, weightLb: 30, reps: 9, completedAt: 1 });
    state = completeSession(state, MON, Date.parse('2026-10-12T17:40:00Z'));
    const events = feedEvents(state, MON);
    const today = events.filter((e) => e.date === MON);
    expect(today.map((e) => e.title)).toEqual(['✓ Push workout']);
    expect(today[0].description).toMatch(/^1 set · .*40 min\n\n.+: 9 reps/);
    expect(today[0].uid).toBe(`done-${MON}@trainer`);
  });

  it('builds the Google Calendar subscribe link from the feed', () => {
    const url = googleSubscribeUrl('https://abc.supabase.co/functions/v1/calendar?token=T');
    expect(url).toBe('https://calendar.google.com/calendar/render?cid=webcal%3A%2F%2Fabc.supabase.co%2Ffunctions%2Fv1%2Fcalendar%3Ftoken%3DT');
  });
});
