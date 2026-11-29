import { useMemo, useState } from 'react';
import { SessionLog } from '../components/SessionLog';
import { Sheet } from '../components/SetSheet';
import { getExercise } from '../data/exercises';
import { describeTarget, equipmentNeeded, weightLabel } from '../lib/builder';
import {
  WEEKDAY_SHORT,
  addDays,
  daysBetween,
  formatLong,
  formatMonth,
  fromDateStr,
  startOfWeek,
  toDateStr,
} from '../lib/dates';
import { buildSchedule, dayInfo, planFor, type DayInfo } from '../lib/planner';
import { deleteSession, editSet, sessionVolume, sessionsOn } from '../lib/session';
import type { AppState, DayStatus, Slot } from '../lib/types';
import { useStore } from '../store';

const STATUS_LABEL: Record<DayStatus, string> = {
  scheduled: 'Scheduled',
  completed: 'Done',
  missed: 'Missed',
  rescheduled: 'Moved',
  rest: 'Rest',
  'in-progress': 'In progress',
};

type View = 'week' | 'month';

export function Calendar() {
  const { state, today, update } = useStore();
  const [view, setView] = useState<View>('week');
  const [anchor, setAnchor] = useState(today); // any date inside the visible week / month
  const [selected, setSelected] = useState<string | null>(null); // the day open in the bottom sheet

  const weekStart = startOfWeek(anchor);
  const monthFirst = toDateStr(new Date(fromDateStr(anchor).getFullYear(), fromDateStr(anchor).getMonth(), 1));
  const gridStart = startOfWeek(monthFirst);
  const horizon = Math.min(900, Math.max(14, daysBetween(today, addDays(view === 'week' ? weekStart : gridStart, 42)) + 1));
  const schedule = useMemo(() => buildSchedule(state, today, horizon), [state, today, horizon]);

  const shift = (dir: 1 | -1) => {
    if (view === 'week') setAnchor(addDays(anchor, dir * 7));
    else {
      const d = fromDateStr(anchor);
      setAnchor(toDateStr(new Date(d.getFullYear(), d.getMonth() + dir, 1)));
    }
  };

  const heading =
    view === 'week'
      ? `${fromDateStr(weekStart).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${fromDateStr(addDays(weekStart, 6)).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
      : formatMonth(anchor);

  const info = (date: string) => dayInfo(state, date, today, schedule);

  return (
    <div className="page">
      <header>
        <p className="eyebrow">Calendar</p>
        <h1 style={{ marginTop: 10 }}>{view === 'week' ? 'This week' : 'Month'}</h1>
      </header>

      <div className="seg" role="group" aria-label="Calendar view">
        <button aria-pressed={view === 'week'} onClick={() => setView('week')}>
          Week
        </button>
        <button aria-pressed={view === 'month'} onClick={() => setView('month')}>
          Month
        </button>
      </div>

      <div className="cal-head">
        <button className="icon-btn" onClick={() => shift(-1)} aria-label={`Previous ${view}`}>
          ‹
        </button>
        <div style={{ textAlign: 'center' }}>
          <div className="eyebrow">{heading}</div>
          <button className="link small" onClick={() => setAnchor(today)}>
            Today
          </button>
        </div>
        <button className="icon-btn" onClick={() => shift(1)} aria-label={`Next ${view}`}>
          ›
        </button>
      </div>

      {view === 'week' ? (
        <div>
          {Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)).map((date) => {
            const d = info(date);
            return (
              <button
                key={date}
                className={`day-row s-${d.status}${d.status === 'rest' ? ' rest' : ''}${selected === date ? ' selected' : ''}`}
                aria-current={date === today ? 'date' : undefined}
                onClick={() => setSelected(date)}
              >
                <span>
                  <span className="dow" style={{ display: 'block' }}>
                    {WEEKDAY_SHORT[fromDateStr(date).getDay()]}
                  </span>
                  <span className="dnum">{fromDateStr(date).getDate()}</span>
                </span>
                <span className="dtype">{d.type ?? 'Rest'}</span>
                <span className={`status ${d.status}`}>
                  {STATUS_LABEL[d.status]}
                  {d.status === 'completed' && (d.count ?? 1) > 1 ? ` ×${d.count}` : ''}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="month" role="grid" aria-label={formatMonth(anchor)}>
          {[1, 2, 3, 4, 5, 6, 0].map((w) => (
            <div className="hd" key={w}>
              {WEEKDAY_SHORT[w].slice(0, 2)}
            </div>
          ))}
          {Array.from({ length: 42 }, (_, i) => addDays(gridStart, i)).map((date) => {
            const d = info(date);
            const inMonth = fromDateStr(date).getMonth() === fromDateStr(anchor).getMonth();
            return (
              <button
                key={date}
                className={`cell s-${d.status}${inMonth ? '' : ' out'}${date === today ? ' today' : ''}${selected === date ? ' selected' : ''}`}
                onClick={() => setSelected(date)}
                aria-label={`${formatLong(date)}: ${d.type ?? 'Rest'}, ${STATUS_LABEL[d.status]}`}
                aria-current={date === today ? 'date' : undefined}
              >
                <span className="n">{fromDateStr(date).getDate()}</span>
                <span className="t">{d.type ? d.type.slice(0, 4) : ''}</span>
                <span className="dots">
                  {Array.from({ length: d.status === 'completed' ? Math.min(d.count ?? 1, 4) : 1 }, (_, k) => (
                    <span className="dot" key={k} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <Sheet title={formatLong(selected)} onClose={() => setSelected(null)}>
          <DayDetail
            state={state}
            date={selected}
            today={today}
            info={info(selected)}
            schedule={schedule}
            onEdit={(key, id, i, patch) => update((s) => editSet(s, key, id, i, patch))}
            onDelete={(key) => update((s) => deleteSession(s, key))}
          />
          <button className="btn quiet" onClick={() => setSelected(null)}>
            Close
          </button>
        </Sheet>
      )}
    </div>
  );
}

function DayDetail({
  state,
  date,
  today,
  info,
  schedule,
  onEdit,
  onDelete,
}: {
  state: AppState;
  date: string;
  today: string;
  info: DayInfo;
  schedule: Slot[];
  onEdit: (key: string, exerciseId: string, setIndex: number, patch: { reps?: number; seconds?: number; weightLb?: number }) => void;
  onDelete: (key: string) => void;
}) {
  const session = state.sessions[date];
  const slot = schedule.find((s) => s.date === date);
  const plan = useMemo(() => (slot && !session ? planFor(state, slot) : null), [state, slot, session]);
  // Extra workouts done the same day are stored as date#2, date#3 and so on.
  const extras = sessionsOn(state, date).filter(([key]) => key !== date);

  return (
    <section className="section" aria-live="polite">
      <span className="eyebrow">{formatLong(date)}</span>
      <div style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
          <h2>{info.type ?? 'Rest day'}</h2>
          <span className={`status ${info.status}`}>{STATUS_LABEL[info.status]}</span>
        </div>

        {session && (session.completedAt || date < today || info.status === 'in-progress') && (
          <div style={{ marginTop: 16 }}>
            {session.completedAt && (
              <p className="muted small" style={{ marginBottom: 8 }}>
                {session.sets.length} {session.sets.length === 1 ? 'set' : 'sets'} · {sessionVolume(session, state.settings.bodyWeightLb ?? 0).toLocaleString()} lb volume
              </p>
            )}
            <SessionLog session={session} dumbbells={state.settings.dumbbellsLb} onEdit={(id, i, patch) => onEdit(date, id, i, patch)} />
            {session.completedAt && <DeleteButton onDelete={() => onDelete(date)} />}
          </div>
        )}

        {!session && info.status === 'missed' && (
          <p className="muted" style={{ marginTop: 12 }}>
            Nothing was logged. {info.type} wasn&apos;t lost: it moved to your next open training day.
          </p>
        )}
        {!session && info.status === 'rescheduled' && (
          <p className="muted" style={{ marginTop: 12 }}>
            You tapped Not today. {info.type} slid to the next training day.
          </p>
        )}
        {!session && info.status === 'rest' && <p className="muted" style={{ marginTop: 12 }}>No workout planned.</p>}

        {extras.map(([key, extra]) => (
          <div key={key} style={{ marginTop: 28 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
              <h2>Extra · {extra.type}</h2>
              <span className={`status ${extra.completedAt ? 'completed' : 'in-progress'}`}>{extra.completedAt ? 'Done' : 'In progress'}</span>
            </div>
            <p className="muted small" style={{ margin: '8px 0' }}>
              {extra.sets.length} {extra.sets.length === 1 ? 'set' : 'sets'} · {sessionVolume(extra, state.settings.bodyWeightLb ?? 0).toLocaleString()} lb volume
            </p>
            <SessionLog session={extra} dumbbells={state.settings.dumbbellsLb} onEdit={(id, i, patch) => onEdit(key, id, i, patch)} />
            {extra.completedAt && <DeleteButton onDelete={() => onDelete(key)} />}
          </div>
        ))}

        {plan && (
          <div style={{ marginTop: 12 }}>
            <p className="muted small">
              ≈ {plan.estMinutes} min · {equipmentNeeded(plan.exercises).join(', ')}
            </p>
            <ol className="ex-list" style={{ marginTop: 8 }}>
              {plan.exercises.map((p, i) => {
                const w = weightLabel(p.exerciseId, p.suggestedWeightLb);
                return (
                  <li key={p.exerciseId} className="ex-row">
                    <span className="idx">{i + 1}</span>
                    <span className="name">{getExercise(p.exerciseId).name}</span>
                    <span className="detail">
                      {describeTarget(p)}
                      {w && <span className="load">{w}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}

/** Takes a finished workout out of the log. Asks first, since it also changes streaks and weight suggestions. */
function DeleteButton({ onDelete }: { onDelete: () => void }) {
  return (
    <button
      className="btn quiet"
      style={{ marginTop: 8 }}
      onClick={() => {
        if (window.confirm('Delete this workout from your log? It will no longer count toward your streak or weight suggestions.')) onDelete();
      }}
    >
      Delete this workout
    </button>
  );
}
