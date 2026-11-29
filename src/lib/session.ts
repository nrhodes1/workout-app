import { dumbbellCount, getExercise, sidesPerSet } from '../data/exercises';
import { isAvailable } from './builder';
import { buildSchedule, planFor, pointerAfter, settingsFor, todayIsOpenSlot, todayType } from './planner';
import { suggest } from './progression';
import type { AppState, GearOverride, LoggedSet, PlannedExercise, Session, WorkoutType } from './types';

export function startSession(state: AppState, today: string, now: number): AppState {
  if (state.sessions[today] || !todayIsOpenSlot(state, today)) return state;
  const type = todayType(state, today);
  const slot = buildSchedule(state, today, 0).find((s) => s.date === today);
  if (!slot) return state;
  const planned = planFor(state, slot).exercises;
  const session: Session = { date: today, type, startedAt: now, planned, sets: [], skipped: [], cursor: 0 };
  return { ...state, sessions: { ...state.sessions, [today]: session }, override: null };
}

/** All sessions on a date, first workout first. Keys are the date, then date#2, date#3 for extra workouts. */
export function sessionsOn(state: AppState, date: string): [string, Session][] {
  return Object.entries(state.sessions)
    .filter(([, s]) => s.date === date)
    .sort((a, b) => a[1].startedAt - b[1].startedAt);
}

/** Key of the workout in progress on a date, if any. */
export function activeSessionKey(state: AppState, date: string): string | null {
  return sessionsOn(state, date).find(([, s]) => !s.completedAt)?.[0] ?? null;
}

/** Picks the type of an extra workout. Only once today's workout is done and nothing is in progress. */
export function chooseExtra(state: AppState, today: string, type: WorkoutType): AppState {
  if (!state.sessions[today]?.completedAt || activeSessionKey(state, today)) return state;
  return { ...state, extra: { date: today, type } };
}

export function cancelExtra(state: AppState): AppState {
  return state.extra ? { ...state, extra: null } : state;
}

/** Starts the chosen extra workout as another session on today's date. */
export function startExtraSession(state: AppState, today: string, now: number): AppState {
  const extra = state.extra;
  if (!extra || extra.date !== today || activeSessionKey(state, today)) return state;
  const planned = planFor(state, { date: today, type: extra.type, occurrence: 0 }).exercises;
  // First free suffix, so deleting an earlier extra never makes a new one overwrite a later one.
  let n = 2;
  while (state.sessions[`${today}#${n}`]) n++;
  const key = `${today}#${n}`;
  const session: Session = { date: today, type: extra.type, startedAt: now, planned, sets: [], skipped: [], cursor: 0 };
  return { ...state, sessions: { ...state.sessions, [key]: session }, extra: null };
}

/** Sets today's workout length. It affects only today's plan and is cleared tomorrow. */
export function setTodayMinutes(state: AppState, today: string, value: number): AppState {
  return { ...state, minutes: { date: today, value } };
}

export type GearItem = { kind: 'bar' } | { kind: 'bench' } | { kind: 'dumbbell'; lb: number };

/** Turns one piece of equipment off (or back on) for today only. Defaults in Set-up are untouched. */
export function toggleGear(state: AppState, today: string, item: GearItem): AppState {
  const g: GearOverride = state.gear?.date === today ? state.gear : { date: today, barOff: false, benchOff: false, dumbbellsOff: [] };
  const next: GearOverride =
    item.kind === 'bar'
      ? { ...g, barOff: !g.barOff }
      : item.kind === 'bench'
        ? { ...g, benchOff: !g.benchOff }
        : {
            ...g,
            dumbbellsOff: g.dumbbellsOff.includes(item.lb) ? g.dumbbellsOff.filter((w) => w !== item.lb) : [...g.dumbbellsOff, item.lb],
          };
  const clear = !next.barOff && !next.benchOff && next.dumbbellsOff.length === 0;
  return { ...state, gear: clear ? null : next };
}

export function resetGear(state: AppState): AppState {
  return state.gear ? { ...state, gear: null } : state;
}

function mapSession(state: AppState, date: string, fn: (s: Session) => Session): AppState {
  const session = state.sessions[date];
  if (!session) return state;
  const next = fn(session);
  return next === session ? state : { ...state, sessions: { ...state.sessions, [date]: next } };
}

export function setCursor(state: AppState, date: string, cursor: number): AppState {
  return mapSession(state, date, (s) => ({ ...s, cursor }));
}

/** Logs (or replaces) one set during a workout. */
export function logSet(state: AppState, date: string, set: LoggedSet): AppState {
  return mapSession(state, date, (s) => {
    const others = s.sets.filter((x) => !(x.exerciseId === set.exerciseId && x.setIndex === set.setIndex));
    return { ...s, sets: [...others, set], skipped: s.skipped.filter((id) => id !== set.exerciseId) };
  });
}

export interface SetPatch {
  weightLb?: number;
  reps?: number;
  seconds?: number;
}

/**
 * Corrects a logged set. Only the log changes: schedule, rotation and
 * reschedules keep their identity, so nothing is regenerated.
 */
export function editSet(
  state: AppState,
  date: string,
  exerciseId: string,
  setIndex: number,
  patch: SetPatch,
): AppState {
  return mapSession(state, date, (s) => ({
    ...s,
    sets: s.sets.map((x) => {
      if (x.exerciseId !== exerciseId || x.setIndex !== setIndex) return x;
      const changed =
        (patch.weightLb !== undefined && patch.weightLb !== x.weightLb) ||
        (patch.reps !== undefined && patch.reps !== x.reps) ||
        (patch.seconds !== undefined && patch.seconds !== x.seconds);
      if (!changed) return x;
      return { ...x, ...patch, edited: true };
    }),
  }));
}

export function skipExercise(state: AppState, date: string, exerciseId: string): AppState {
  return mapSession(state, date, (s) =>
    s.skipped.includes(exerciseId) ? s : { ...s, skipped: [...s.skipped, exerciseId] },
  );
}

/** A plan entry for an exercise, with the weight and reps suggested from the log. */
function planEntry(state: AppState, key: string, exerciseId: string, sets: number): PlannedExercise {
  const ex = getExercise(exerciseId);
  const date = state.sessions[key]?.date;
  const sug = suggest(ex, state.sessions, settingsFor(state, date ?? key).dumbbellsLb, key);
  return ex.kind === 'timed'
    ? { exerciseId, sets, seconds: sug.seconds, suggestedWeightLb: 0, note: sug.note }
    : { exerciseId, sets, repTarget: sug.repTarget, suggestedWeightLb: sug.weightLb, note: sug.note };
}

const hasSets = (s: Session, exerciseId: string) => s.sets.some((x) => x.exerciseId === exerciseId);

/** Replaces a not-yet-started exercise with one of its substitutes that the user's equipment allows. */
export function swapExercise(state: AppState, date: string, index: number): AppState {
  return mapSession(state, date, (s) => {
    const current = s.planned[index];
    if (!current || hasSets(s, current.exerciseId)) return s;
    const inPlan = new Set(s.planned.map((p) => p.exerciseId));
    const sub = getExercise(current.exerciseId).substitutes.find(
      (id) => !inPlan.has(id) && isAvailable(getExercise(id), settingsFor(state, s.date)),
    );
    if (!sub) return s;
    return { ...s, planned: s.planned.map((p, i) => (i === index ? planEntry(state, date, sub, current.sets) : p)) };
  });
}

/** Replaces a not-yet-started exercise with any other exercise that is not already in the workout. */
export function replaceExercise(state: AppState, key: string, index: number, exerciseId: string): AppState {
  return mapSession(state, key, (s) => {
    const current = s.planned[index];
    if (!current || hasSets(s, current.exerciseId) || s.planned.some((p) => p.exerciseId === exerciseId)) return s;
    return { ...s, planned: s.planned.map((p, i) => (i === index ? planEntry(state, key, exerciseId, current.sets) : p)) };
  });
}

/** Takes a not-yet-started exercise out of the workout. The screen stays on the same exercise. */
export function removeExercise(state: AppState, key: string, index: number): AppState {
  return mapSession(state, key, (s) => {
    const current = s.planned[index];
    if (!current || hasSets(s, current.exerciseId)) return s;
    return {
      ...s,
      planned: s.planned.filter((_, i) => i !== index),
      skipped: s.skipped.filter((id) => id !== current.exerciseId),
      cursor: index < s.cursor ? s.cursor - 1 : s.cursor,
    };
  });
}

/** Adds an exercise to the end of the workout. */
export function addExercise(state: AppState, key: string, exerciseId: string): AppState {
  return mapSession(state, key, (s) => {
    if (s.planned.some((p) => p.exerciseId === exerciseId)) return s;
    return { ...s, planned: [...s.planned, planEntry(state, key, exerciseId, 3)] };
  });
}

/** Drops a session where nothing was logged so the day's slot stays open. */
export function discardSession(state: AppState, date: string): AppState {
  if (!state.sessions[date]) return state;
  const { [date]: _discarded, ...rest } = state.sessions;
  void _discarded;
  return { ...state, sessions: rest };
}

/**
 * Removes a finished workout from the log, as if it never happened: volume, streak, calendar dots and weight
 * suggestions all come from the log, so they follow. If it was the latest workout in the rotation, the rotation
 * steps back onto it so the next workout is not skipped.
 */
export function deleteSession(state: AppState, key: string): AppState {
  const session = state.sessions[key];
  if (!session?.completedAt) return state;
  const { [key]: _gone, ...rest } = state.sessions;
  void _gone;
  let rotation = state.rotation;
  const { order, pointer } = rotation;
  const i = order.indexOf(session.type);
  const latest = !Object.values(rest).some((s) => s.completedAt && order.includes(s.type) && s.completedAt > session.completedAt!);
  if (i >= 0 && latest && pointer === (i + 1) % order.length) rotation = { ...rotation, pointer: i };
  return { ...state, sessions: rest, rotation };
}

/** Finishes the session and advances the rotation pointer past this workout. */
export function completeSession(state: AppState, date: string, now: number): AppState {
  const session = state.sessions[date];
  if (!session || session.completedAt) return state;
  return {
    ...state,
    sessions: { ...state.sessions, [date]: { ...session, completedAt: now } },
    rotation: { ...state.rotation, pointer: pointerAfter(state, session.type) },
    override: null,
  };
}

export function setsFor(session: Session, exerciseId: string): LoggedSet[] {
  return session.sets.filter((x) => x.exerciseId === exerciseId).sort((a, b) => a.setIndex - b.setIndex);
}

/** Share of body weight that a bodyweight exercise actually lifts, by movement pattern (rough, standard estimates). */
const BODY_SHARE: Record<string, number> = {
  'horizontal-push': 0.64,
  'vertical-push': 0.7,
  triceps: 0.6,
  'vertical-pull': 1,
  squat: 0.7,
  glute: 0.5,
  'core-flex': 0.3,
  'core-rotation': 0.3,
  'core-brace': 0.25,
};

/**
 * Weight moved in one set. Dumbbell work counts every dumbbell in use (a pair is twice the number on the stepper);
 * bodyweight work counts the share of body weight it lifts, once a body weight is set. Held exercises count nothing.
 * One-side-at-a-time exercises log reps per side, so their reps count twice (one arm row: 10 reps at 35 lb is 700 lb).
 */
export function setVolume(s: LoggedSet, bodyWeightLb = 0): number {
  if (s.reps === undefined) return 0;
  const ex = getExercise(s.exerciseId);
  const reps = s.reps * sidesPerSet(ex);
  const count = dumbbellCount(ex);
  if (count > 0) return s.weightLb * count * reps;
  return Math.round(bodyWeightLb * (BODY_SHARE[ex.pattern] ?? 0) * reps);
}

export function sessionVolume(session: Session, bodyWeightLb = 0): number {
  return session.sets.reduce((sum, s) => sum + setVolume(s, bodyWeightLb), 0);
}
