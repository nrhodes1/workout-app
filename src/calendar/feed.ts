import type { FeedEvent } from '../../supabase/functions/_shared/ical';
import { getExercise, requiresDumbbell, sideUnit, weightUnit } from '../data/exercises';
import { addDays } from '../lib/dates';
import { buildSchedule, planFor } from '../lib/planner';
import { sessionVolume, setsFor } from '../lib/session';
import type { AppState, PlannedExercise, Session } from '../lib/types';

/** How far ahead planned workouts go into the feed. */
export const FEED_AHEAD_DAYS = 56;
/** How far back finished workouts stay in the feed. */
export const FEED_BACK_DAYS = 365;

const APP_URL = 'https://home-work-out.netlify.app';

function plannedLine(p: PlannedExercise): string {
  const ex = getExercise(p.exerciseId);
  const side = sideUnit(ex) ? ` ${sideUnit(ex)}` : '';
  const target = ex.kind === 'timed' ? `${p.seconds ?? ex.seconds}s${side}` : `${p.repTarget} reps${side}`;
  const weight = requiresDumbbell(ex) && p.suggestedWeightLb > 0 ? ` · ${p.suggestedWeightLb} ${weightUnit(ex)}` : '';
  return `${ex.name}: ${p.sets} × ${target}${weight}`;
}

function doneLine(session: Session, exerciseId: string): string | null {
  const sets = setsFor(session, exerciseId);
  if (sets.length === 0) return null;
  const ex = getExercise(exerciseId);
  const side = sideUnit(ex) ? ` ${sideUnit(ex)}` : '';
  if (ex.kind === 'timed') return `${ex.name}: ${sets.map((s) => `${s.seconds ?? 0}s`).join(', ')}${side}`;
  const reps = sets.map((s) => s.reps ?? 0).join(', ');
  const top = Math.max(...sets.map((s) => s.weightLb));
  const weight = requiresDumbbell(ex) && top > 0 ? ` × ${top} ${weightUnit(ex)}` : '';
  return `${ex.name}: ${reps} reps${side}${weight}`;
}

/**
 * The workouts as calendar events: finished ones from the last year (with what was done) and the planned ones for
 * the next eight weeks (with the plan). Missed and skipped days are left out. All-day events, one per workout.
 */
export function feedEvents(state: AppState, today: string): FeedEvent[] {
  const events: FeedEvent[] = [];
  const bodyWeight = state.settings.bodyWeightLb ?? 0;
  const from = addDays(today, -FEED_BACK_DAYS);

  const finished = Object.entries(state.sessions)
    .filter(([, s]) => s.completedAt && s.date >= from && s.date <= today)
    .sort((a, b) => a[1].date.localeCompare(b[1].date) || a[1].startedAt - b[1].startedAt);
  for (const [key, s] of finished) {
    const minutes = Math.max(1, Math.round((s.completedAt! - s.startedAt) / 60000));
    const volume = sessionVolume(s, bodyWeight);
    const summary = [`${s.sets.length} ${s.sets.length === 1 ? 'set' : 'sets'}`, volume > 0 ? `${volume.toLocaleString('en-US')} lb volume` : null, `${minutes} min`]
      .filter(Boolean)
      .join(' · ');
    const lines = s.planned.map((p) => doneLine(s, p.exerciseId)).filter((l): l is string => !!l);
    events.push({ uid: `done-${key}@trainer`, date: s.date, title: `✓ ${s.type} workout`, description: [summary, '', ...lines].join('\n') });
  }

  for (const slot of buildSchedule(state, today, FEED_AHEAD_DAYS)) {
    const plan = planFor(state, slot);
    const lines = plan.exercises.map(plannedLine);
    events.push({
      uid: `plan-${slot.date}@trainer`,
      date: slot.date,
      title: `${slot.type} workout`,
      description: [`About ${plan.estMinutes} min`, '', ...lines, '', `Open the app: ${APP_URL}`].join('\n'),
    });
  }
  return events;
}
