const pad = (n: number) => String(n).padStart(2, '0');

export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromDateStr(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function addDays(s: string, n: number): string {
  const d = fromDateStr(s);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

export function weekday(s: string): number {
  return fromDateStr(s).getDay();
}

export function todayStr(): string {
  return toDateStr(new Date());
}

/** Monday of the week containing the date. */
export function startOfWeek(s: string): string {
  const wd = weekday(s);
  return addDays(s, -((wd + 6) % 7));
}

export function daysBetween(a: string, b: string): number {
  return Math.round((fromDateStr(b).getTime() - fromDateStr(a).getTime()) / 86400000);
}

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** Display order, Monday first. */
export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function formatLong(s: string): string {
  return fromDateStr(s).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

export function formatShort(s: string): string {
  return fromDateStr(s).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatMonth(s: string): string {
  return fromDateStr(s).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}
