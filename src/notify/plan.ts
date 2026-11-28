import { buildSchedule, settingsFor } from '../lib/planner';
import type { AppState } from '../lib/types';
import type { PlanEntry } from '../../supabase/functions/_shared/reminders';

/** How many days ahead the server is told about. Reminders stop if the app is not opened for this long. */
export const PLAN_DAYS = 14;

/**
 * The upcoming workouts, as the server needs them. Today appears only while it is still open (not done and
 * not moved), so a morning reminder is never sent for a workout you have already finished.
 */
export function upcomingPlan(state: AppState, today: string): PlanEntry[] {
  return buildSchedule(state, today, PLAN_DAYS).map((slot) => ({
    date: slot.date,
    type: slot.type,
    minutes: settingsFor(state, slot.date).targetMinutes,
  }));
}
