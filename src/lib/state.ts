import { addDays } from './dates';
import { ROTATION_ORDER, type AppState, type Settings } from './types';

export const STORAGE_KEY = 'home-strength-planner:v1';

export const WEEKDAY_PRESETS: Record<number, number[]> = {
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 6],
  5: [1, 2, 3, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
};

export const MIN_DAYS = 2;
export const MAX_DAYS = 6;

export const DEFAULT_REMINDERS = {
  evening: { on: true, time: '20:00' },
  morning: { on: true, time: '07:30' },
};

/** Keeps saved reminder preferences usable: valid HH:MM times and both switches present. */
export function normalizeReminders(r: Partial<AppState['reminders']> | undefined): AppState['reminders'] {
  const okTime = (v: unknown, fallback: string) => (typeof v === 'string' && /^([01]?\d|2[0-3]):[0-5]\d$/.test(v) ? v.padStart(5, '0') : fallback);
  return {
    evening: { on: r?.evening?.on ?? DEFAULT_REMINDERS.evening.on, time: okTime(r?.evening?.time, DEFAULT_REMINDERS.evening.time) },
    morning: { on: r?.morning?.on ?? DEFAULT_REMINDERS.morning.on, time: okTime(r?.morning?.time, DEFAULT_REMINDERS.morning.time) },
  };
}

export function defaultSettings(): Settings {
  return {
    daysPerWeek: 4,
    trainingWeekdays: [...WEEKDAY_PRESETS[4]],
    targetMinutes: 45,
    dumbbellsLb: [10, 15, 20, 25, 30, 35, 40],
    hasPullUpBar: true,
    hasBench: true,
    bodyWeightLb: null,
  };
}

export function defaultState(today: string): AppState {
  return {
    version: 1,
    settings: defaultSettings(),
    rotation: { order: [...ROTATION_ORDER], pointer: 0 },
    sessions: {},
    rescheduled: {},
    missed: {},
    override: null,
    extra: null,
    minutes: null,
    gear: null,
    reminders: normalizeReminders(undefined),
    profile: null,
    updatedAt: 0,
    lastReconciled: addDays(today, -1),
    createdAt: today,
  };
}

/** Keeps daysPerWeek and the weekday list consistent; weekdays are the source of truth. */
export function normalizeSettings(s: Settings): Settings {
  const days = [...new Set(s.trainingWeekdays.filter((d) => d >= 0 && d <= 6))].sort((a, b) => a - b);
  const weekdays = days.length >= MIN_DAYS ? days.slice(0, MAX_DAYS) : [...WEEKDAY_PRESETS[4]];
  const dumbbells = [...new Set(s.dumbbellsLb.filter((w) => Number.isFinite(w) && w > 0))].sort((a, b) => a - b);
  return {
    daysPerWeek: weekdays.length,
    trainingWeekdays: weekdays,
    targetMinutes: Math.min(120, Math.max(15, Math.round(s.targetMinutes) || 45)),
    dumbbellsLb: dumbbells,
    hasPullUpBar: !!s.hasPullUpBar,
    hasBench: !!s.hasBench,
    bodyWeightLb: typeof s.bodyWeightLb === 'number' && Number.isFinite(s.bodyWeightLb) && s.bodyWeightLb > 0 ? Math.min(700, Math.round(s.bodyWeightLb * 2) / 2) : null,
  };
}

export function isAppState(v: unknown): v is AppState {
  if (!v || typeof v !== 'object') return false;
  const s = v as Partial<AppState>;
  return (
    s.version === 1 &&
    !!s.settings &&
    Array.isArray(s.settings.trainingWeekdays) &&
    Array.isArray(s.settings.dumbbellsLb) &&
    !!s.rotation &&
    Array.isArray(s.rotation.order) &&
    typeof s.rotation.pointer === 'number' &&
    !!s.sessions &&
    typeof s.sessions === 'object' &&
    !!s.rescheduled &&
    !!s.missed &&
    typeof s.lastReconciled === 'string'
  );
}

export function loadState(today: string): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isAppState(parsed)) return { ...parsed, extra: parsed.extra ?? null, minutes: parsed.minutes ?? null, gear: parsed.gear ?? null, reminders: normalizeReminders(parsed.reminders), profile: parsed.profile ?? null, updatedAt: parsed.updatedAt ?? 0, settings: normalizeSettings(parsed.settings) };
    }
  } catch {
    // Corrupt or unavailable storage: fall back to a fresh state.
  }
  return defaultState(today);
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked; the in-memory state keeps working.
  }
}

export function exportJson(state: AppState): string {
  return JSON.stringify({ app: 'home-strength-planner', exportedAt: new Date().toISOString(), data: state }, null, 2);
}

export function parseImport(text: string): AppState {
  const parsed: unknown = JSON.parse(text);
  const data = parsed && typeof parsed === 'object' && 'data' in parsed ? (parsed as { data: unknown }).data : parsed;
  if (!isAppState(data)) throw new Error('This file is not a valid backup.');
  return { ...data, override: data.override ?? null, extra: data.extra ?? null, minutes: data.minutes ?? null, gear: data.gear ?? null, reminders: normalizeReminders(data.reminders), profile: data.profile ?? null, updatedAt: data.updatedAt ?? 0, settings: normalizeSettings(data.settings) };
}
