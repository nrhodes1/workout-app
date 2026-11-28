// Scheduling rules for workout reminders. Pure TypeScript with no Deno or browser APIs, so the same file
// runs in the Supabase function and in the app's tests.

export interface PlanEntry {
  /** Local calendar date of a planned workout, YYYY-MM-DD. */
  date: string;
  type: string;
  /** Rough length in minutes, for the message. */
  minutes?: number;
}

export interface ReminderRow {
  evening_on: boolean;
  /** HH:MM, 24 hour, in the user's own time zone. */
  evening_time: string;
  morning_on: boolean;
  morning_time: string;
  /** IANA name such as America/New_York. */
  timezone: string;
  /** The workouts coming up, as last reported by the app. */
  plan: PlanEntry[];
  /** The workout date each reminder was last sent for, so it is never sent twice. */
  last_evening_for: string | null;
  last_morning_for: string | null;
}

export interface Due {
  kind: 'evening' | 'morning';
  /** The workout this reminder is about. */
  forDate: string;
  title: string;
  body: string;
}

/** A reminder is only sent within this long after its time, so a late wake-up cannot send a stale one. */
export const GRACE_MINUTES = 120;

export function parseTime(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

/** The date and minutes-since-midnight in a time zone (falls back to UTC for an unknown zone). */
export function localNow(now: Date, timeZone: string): { date: string; minutes: number } {
  const format = (zone: string) =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = format(timeZone);
  } catch {
    parts = format('UTC');
  }
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const minutesText = (e: PlanEntry) => (e.minutes ? `About ${e.minutes} min. ` : '');

/** Which reminders should go out right now for one user. */
export function dueReminders(row: ReminderRow, now: Date): Due[] {
  const { date: today, minutes } = localNow(now, row.timezone);
  const out: Due[] = [];

  const inWindow = (time: string) => {
    const target = parseTime(time);
    return target !== null && minutes >= target && minutes < target + GRACE_MINUTES;
  };

  if (row.evening_on && inWindow(row.evening_time)) {
    const tomorrow = addDays(today, 1);
    const entry = row.plan.find((p) => p.date === tomorrow);
    if (entry && row.last_evening_for !== tomorrow) {
      out.push({ kind: 'evening', forDate: tomorrow, title: `Tomorrow: ${entry.type}`, body: `${minutesText(entry)}Open the app to see the plan.` });
    }
  }

  if (row.morning_on && inWindow(row.morning_time)) {
    const entry = row.plan.find((p) => p.date === today);
    if (entry && row.last_morning_for !== today) {
      out.push({ kind: 'morning', forDate: today, title: `Today: ${entry.type}`, body: `${minutesText(entry)}Ready when you are.` });
    }
  }
  return out;
}
