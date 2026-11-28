import { useEffect, useState } from 'react';
import { getExercise } from '../data/exercises';
import { describeTarget, estimateMinutes } from '../lib/builder';
import { settingsFor } from '../lib/planner';
import { addExercise, editSet, removeExercise, replaceExercise, setCursor, setsFor } from '../lib/session';
import type { LoggedSet, Session } from '../lib/types';
import { useStore } from '../store';
import { ExercisePicker } from './ExercisePicker';
import { SetRow } from './SessionLog';
import { SetSheet, Sheet } from './SetSheet';

type Status = 'done' | 'current' | 'upcoming';
type Picking = { kind: 'swap'; index: number } | { kind: 'add' } | null;

/**
 * The whole workout in order: finished exercises greyed (tap to go back to one, or Edit reps to correct its sets), the
 * current one highlighted, the rest below (tap to jump to one). Upcoming exercises can be swapped or removed, and more can be added.
 */
export function WorkoutList({ sid, session, onClose }: { sid: string; session: Session; onClose: () => void }) {
  const { state, update } = useStore();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<LoggedSet | null>(null);
  const [picking, setPicking] = useState<Picking>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const settings = settingsFor(state, session.date);
  const elapsed = Math.max(0, Math.round((now - session.startedAt) / 60000));
  const live = editing ? session.sets.find((s) => s.exerciseId === editing.exerciseId && s.setIndex === editing.setIndex) : null;

  const statusOf = (i: number): Status => {
    const p = session.planned[i];
    const n = setsFor(session, p.exerciseId).length;
    if (i === session.cursor) return 'current';
    return n > 0 && (n >= p.sets || i < session.cursor) ? 'done' : 'upcoming';
  };
  const toggle = (id: string) =>
    setExpanded((cur) => {
      const next = new Set(cur);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const go = (i: number) => {
    if (i !== session.cursor) update((s) => setCursor(s, sid, i));
    onClose();
  };

  return (
    <Sheet title="Workout" onClose={onClose}>
      <div>
        <h2>{session.type}</h2>
        <p className="muted small" style={{ marginTop: 6 }}>
          {elapsed} min in · about {estimateMinutes(session.planned)} min total
        </p>
      </div>

      <ol className="wl">
        {session.planned.map((p, i) => {
          const ex = getExercise(p.exerciseId);
          const status = statusOf(i);
          const sets = setsFor(session, p.exerciseId);
          const untouched = sets.length === 0;
          return (
            <li key={p.exerciseId} className={`wl-row ${status}`} aria-current={status === 'current' ? 'step' : undefined}>
              <span className="idx">{i + 1}</span>
              <button className="wl-name" onClick={() => go(i)}>
                <span>{ex.name}</span>
                <span className="wl-meta">
                  {status === 'done'
                    ? sets.length === 1
                      ? '1 set'
                      : `${sets.length} sets`
                    : status === 'current' && sets.length < p.sets
                      ? `Set ${sets.length + 1} of ${p.sets}`
                      : untouched
                        ? describeTarget(p)
                        : `${sets.length} of ${p.sets} sets`}
                </span>
              </button>
              {status === 'done' && (
                <span className="wl-actions">
                  <button className="link small" aria-expanded={expanded.has(p.exerciseId)} onClick={() => toggle(p.exerciseId)} aria-label={`Edit reps for ${ex.name}`}>
                    Edit reps
                  </button>
                </span>
              )}
              {status !== 'done' && untouched && (
                <span className="wl-actions">
                  <button className="link small" onClick={() => setPicking({ kind: 'swap', index: i })} aria-label={`Swap ${ex.name}`}>
                    Swap
                  </button>
                  <button className="wl-remove" onClick={() => update((s) => removeExercise(s, sid, i))} aria-label={`Remove ${ex.name}`}>
                    −
                  </button>
                </span>
              )}
              {status === 'done' && expanded.has(p.exerciseId) && (
                <div className="wl-sets">
                  {sets.map((s) => (
                    <SetRow key={s.setIndex} set={s} planned={p} onClick={() => setEditing(s)} />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="btn-row">
        <button className="btn" onClick={() => setPicking({ kind: 'add' })}>
          Add exercise
        </button>
        <button className="btn quiet" onClick={onClose}>
          Close
        </button>
      </div>

      {picking && (
        <ExercisePicker
          title={picking.kind === 'swap' ? 'Swap exercise' : 'Add exercise'}
          type={session.type}
          taken={new Set(session.planned.map((p) => p.exerciseId))}
          settings={settings}
          onPick={(id) => {
            update((s) => (picking.kind === 'swap' ? replaceExercise(s, sid, picking.index, id) : addExercise(s, sid, id)));
            setPicking(null);
          }}
          onClose={() => setPicking(null)}
        />
      )}

      {live && (
        <SetSheet
          set={live}
          dumbbells={settings.dumbbellsLb}
          onSave={(patch) => update((s) => editSet(s, sid, live.exerciseId, live.setIndex, patch))}
          onClose={() => setEditing(null)}
        />
      )}
    </Sheet>
  );
}
