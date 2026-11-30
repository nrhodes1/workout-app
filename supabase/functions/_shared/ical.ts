// A minimal iCalendar (RFC 5545) writer for the workout feed. Pure TypeScript with no Deno or browser APIs,
// so the same file runs in the Supabase function and in the app's tests.

/** One all-day event in the feed. */
export interface FeedEvent {
  /** Stable across updates, so a calendar app replaces the event instead of adding a copy. */
  uid: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  title: string;
  description?: string;
}

/** How often calendar apps are asked to check for changes. Google decides for itself, usually every few hours. */
export const REFRESH = 'PT6H';

const pad = (n: number) => String(n).padStart(2, '0');

/** YYYY-MM-DD to the iCalendar DATE form, YYYYMMDD. */
const icsDate = (date: string) => date.replaceAll('-', '');

/** The day after a YYYY-MM-DD date (all-day events end on the following day). */
export function nextDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** UTC timestamp in the iCalendar DATE-TIME form, e.g. 20261130T153000Z. */
export function icsStamp(now: Date): string {
  return `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
}

/** Escapes text values: backslash, semicolon, comma and line breaks. */
export function escapeText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Folds a content line to at most 75 bytes per line, continuing with a leading space (RFC 5545 3.1). */
export function fold(line: string): string {
  const bytes = new TextEncoder();
  const out: string[] = [];
  let current = '';
  let size = 0;
  for (const ch of line) {
    const n = bytes.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // continuation lines start with a space
    if (size + n > limit) {
      out.push(current);
      current = '';
      size = 0;
    }
    current += ch;
    size += n;
  }
  out.push(current);
  return out.join('\r\n ');
}

export function buildIcs(events: FeedEvent[], opts: { name: string; now: Date }): string {
  const stamp = icsStamp(opts.now);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Trainer//Workout calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(opts.name)}`,
    `REFRESH-INTERVAL;VALUE=DURATION:${REFRESH}`,
    `X-PUBLISHED-TTL:${REFRESH}`,
  ];
  for (const e of events) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) continue;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeText(e.uid)}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(e.date)}`,
      `DTEND;VALUE=DATE:${icsDate(nextDay(e.date))}`,
      `SUMMARY:${escapeText(e.title)}`,
      ...(e.description ? [`DESCRIPTION:${escapeText(e.description)}`] : []),
      'TRANSP:TRANSPARENT', // all-day workouts don't block the day as busy
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
