import { addDays, weekday } from './dates';
import { buildWorkout, estimateMinutes } from './builder';
import type { AppState, DayStatus, PlannedWorkout, Settings, Slot, WorkoutType } from './types';

/** Index to point at after finishing a workout of this type. Extra types leave the rotation untouched. */
export function pointerAfter(state: AppState, type: WorkoutType): number {
  const { order, pointer } = state.rotation;
  const i = order.indexOf(type);
  return i >= 0 ? (i + 1) % order.length : pointer;
}

/** Index to point at when a workout of this type is pushed back (skipped or never done). */
export function pointerAt(state: AppState, type: WorkoutType): number {
  const i = state.rotation.order.indexOf(type);
  return i >= 0 ? i : state.rotation.pointer;
}

export function isTrainingWeekday(state: AppState, date: string): boolean {
  return state.settings.trainingWeekdays.includes(weekday(date));
}

/** The type today's workout will be if nothing else changes. */
export function todayType(state: AppState, today: string): WorkoutType {
  const session = state.sessions[today];
  if (session) return session.type;
  if (state.override?.date === today) return state.override.type;
  const { order, pointer } = state.rotation;
  return order[pointer % order.length];
}

/** Whether today is an open slot: a training day (or forced) not already done or pushed back. */
export function todayIsOpenSlot(state: AppState, today: string): boolean {
  const session = state.sessions[today];
  if (session?.completedAt) return false;
  if (state.rescheduled[today]) return false;
  if (session) return true;
  return isTrainingWeekday(state, today) || state.override?.date === today;
}

/**
 * Regenerates the upcoming schedule from the rotation pointer onto the training-day slots.
 * Pure: nothing is stored, so there is no hand-maintained schedule to corrupt.
 */
export function buildSchedule(state: AppState, today: string, horizonDays = 84): Slot[] {
  const { order } = state.rotation;
  let pointer = state.rotation.pointer;
  const slots: Slot[] = [];
  const seen: Partial<Record<WorkoutType, number>> = {};
  const push = (date: string, type: WorkoutType) => {
    slots.push({ date, type, occurrence: seen[type] ?? 0 });
    seen[type] = (seen[type] ?? 0) + 1;
  };

  if (todayIsOpenSlot(state, today)) {
    const type = todayType(state, today);
    push(today, type);
    pointer = pointerAfter(state, type);
  }
  for (let i = 1; i <= horizonDays; i++) {
    const date = addDays(today, i);
    if (!isTrainingWeekday(state, date)) continue;
    const type = order[pointer % order.length];
    push(date, type);
    pointer = (pointer + 1) % order.length;
  }
  return slots;
}

export function completedCount(state: AppState, type: WorkoutType): number {
  return Object.values(state.sessions).filter((s) => s.completedAt && s.type === type).length;
}

/**
 * The settings that apply on a date: the defaults, minus any equipment turned off for that day,
 * with the day's workout length if one was chosen. Only today can have overrides.
 */
export function settingsFor(state: AppState, date: string): Settings {
  const s = { ...state.settings };
  const g = state.gear;
  if (g && g.date === date) {
    s.hasPullUpBar = s.hasPullUpBar && !g.barOff;
    s.hasBench = s.hasBench && !g.benchOff;
    s.dumbbellsLb = s.dumbbellsLb.filter((w) => !g.dumbbellsOff.includes(w));
  }
  if (state.minutes?.date === date) s.targetMinutes = state.minutes.value;
  return s;
}

export function planFor(state: AppState, slot: Slot): PlannedWorkout {
  const seed = completedCount(state, slot.type) + slot.occurrence;
  const settings = settingsFor(state, slot.date);
  const exercises = buildWorkout(slot.type, seed, settings, state.sessions, slot.date);
  return {
    date: slot.date,
    type: slot.type,
    exercises,
    status: 'scheduled',
    estMinutes: estimateMinutes(exercises),
  };
}

export interface DayInfo {
  date: string;
  status: DayStatus;
  type?: WorkoutType;
  /** Workouts completed that day (calendar dots). */
  count?: number;
}

export function dayInfo(state: AppState, date: string, today: string, schedule: Slot[]): DayInfo {
  const session = state.sessions[date];
  if (session?.completedAt) {
    const count = Object.values(state.sessions).filter((s) => s.date === date && s.completedAt).length;
    return { date, status: 'completed', type: session.type, count };
  }
  if (date < today) {
    if (state.rescheduled[date]) return { date, status: 'rescheduled', type: state.rescheduled[date] };
    if (state.missed[date]) return { date, status: 'missed', type: state.missed[date] };
    return { date, status: 'rest' };
  }
  if (state.rescheduled[date]) return { date, status: 'rescheduled', type: state.rescheduled[date] };
  if (session) return { date, status: 'in-progress', type: session.type };
  const slot = schedule.find((s) => s.date === date);
  if (slot) return { date, status: 'scheduled', type: slot.type };
  return { date, status: 'rest' };
}

/** "Not today": today becomes rescheduled, the pointer stays on the skipped workout, the rest regenerates. */
export function skipToday(state: AppState, today: string): AppState {
  if (!todayIsOpenSlot(state, today) || state.sessions[today]) return state;
  const type = todayType(state, today);
  return {
    ...state,
    rescheduled: { ...state.rescheduled, [today]: type },
    rotation: { ...state.rotation, pointer: pointerAt(state, type) },
    override: null,
  };
}

/** Sets today's workout type; the future continues the rotation after it. */
export function changeTodayType(state: AppState, today: string, type: WorkoutType): AppState {
  if (state.sessions[today]) return state;
  const { [today]: _removed, ...rescheduled } = state.rescheduled;
  void _removed;
  return { ...state, rescheduled, override: { date: today, type } };
}

/** Undo "Train anyway" on a rest day: back to resting. Only for scheduled rest days that have no workout started. */
export function restToday(state: AppState, today: string): AppState {
  if (isTrainingWeekday(state, today) || state.sessions[today] || state.override?.date !== today) return state;
  return { ...state, override: null };
}

/** Train on a rest day (or after tapping Not today) with the next workout in the rotation. */
export function trainToday(state: AppState, today: string): AppState {
  if (state.sessions[today]?.completedAt) return state;
  const { order, pointer } = state.rotation;
  return changeTodayType(state, today, order[pointer % order.length]);
}

/**
 * Records missed days and cleans up stale state. Pointer is never advanced by a miss,
 * so a missed workout is not lost: it lands on the next open slot.
 */
export function reconcile(state: AppState, today: string): AppState {
  const yesterday = addDays(today, -1);
  if (state.lastReconciled >= yesterday) return state;

  let next = state;
  // A half-done workout from a past day counts as done; an empty one is dropped. This covers extra workouts too.
  for (const [key, session] of Object.entries(next.sessions)) {
    if (session.date >= today || session.completedAt) continue;
    if (session.sets.length > 0) {
      const completedAt = Math.max(...session.sets.map((x) => x.completedAt));
      next = {
        ...next,
        sessions: { ...next.sessions, [key]: { ...session, completedAt } },
        rotation: { ...next.rotation, pointer: pointerAfter(next, session.type) },
      };
    } else {
      const { [key]: _gone, ...rest } = next.sessions;
      void _gone;
      next = { ...next, sessions: rest };
    }
  }
  let start = addDays(state.lastReconciled, 1);
  const earliest = addDays(today, -400);
  if (start < earliest) start = earliest;

  for (let d = start; d < today; d = addDays(d, 1)) {
    if (next.sessions[d]?.completedAt || next.rescheduled[d] || next.missed[d]) continue;

    const forced = next.override?.date === d;
    if (isTrainingWeekday(next, d) || forced) {
      const { order, pointer } = next.rotation;
      const type = forced ? next.override!.type : order[pointer % order.length];
      next = {
        ...next,
        missed: { ...next.missed, [d]: type },
        rotation: forced ? { ...next.rotation, pointer: pointerAt(next, type) } : next.rotation,
        override: forced ? null : next.override,
      };
    }
  }

  if (next.override && next.override.date < today) next = { ...next, override: null };
  if (next.extra && next.extra.date < today) next = { ...next, extra: null };
  if (next.minutes && next.minutes.date < today) next = { ...next, minutes: null };
  if (next.gear && next.gear.date < today) next = { ...next, gear: null };
  return { ...next, lastReconciled: yesterday };
}
