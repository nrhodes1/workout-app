import { useState } from 'react';
import { getExercise, requiresDumbbell, sideUnit, weightUnit } from '../data/exercises';
import { setsFor, type SetPatch } from '../lib/session';
import type { LoggedSet, PlannedExercise, Session } from '../lib/types';
import { SetSheet } from './SetSheet';

interface Props {
  session: Session;
  dumbbells: number[];
  onEdit: (exerciseId: string, setIndex: number, patch: SetPatch) => void;
  /** One line per exercise; its sets drop down when asked for. */
  collapsible?: boolean;
}

/** One logged set: what was done, against what was planned. Tap to correct it. */
export function SetRow({ set, planned, onClick }: { set: LoggedSet; planned: PlannedExercise; onClick: () => void }) {
  const ex = getExercise(set.exerciseId);
  const timed = ex.kind === 'timed';
  const target = timed ? (set.targetSeconds ?? planned.seconds) : (set.targetReps ?? planned.repTarget);
  const actual = timed ? set.seconds : set.reps;
  const unit = timed ? 's' : '';
  return (
    <button className="set-row" onClick={onClick} aria-label={`Edit set ${set.setIndex + 1} of ${ex.name}`}>
      <span className="lbl">Set {set.setIndex + 1}</span>
      <span className="val">
        {actual}
        {unit}
        {timed ? '' : ' reps'}
        {sideUnit(ex) ? ` ${sideUnit(ex)}` : ''}
        {requiresDumbbell(ex) ? ` × ${set.weightLb} ${weightUnit(ex)}` : ''}
        {set.edited && <span className="edited">edited</span>}
      </span>
      <span className="tgt">
        target {target}
        {unit}
      </span>
    </button>
  );
}

/** Planned vs. actual for each exercise; every set is tappable to correct. */
export function SessionLog({ session, dumbbells, onEdit, collapsible }: Props) {
  const [editing, setEditing] = useState<LoggedSet | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setExpanded((cur) => {
      const next = new Set(cur);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  // Re-read the live set so the sheet never edits a stale copy.
  const live = editing ? session.sets.find((s) => s.exerciseId === editing.exerciseId && s.setIndex === editing.setIndex) : null;

  return (
    <div>
      {session.planned.map((p) => {
        const ex = getExercise(p.exerciseId);
        const sets = setsFor(session, p.exerciseId);
        return (
          <div className={`log-ex${collapsible ? ' collapsible' : ''}`} key={p.exerciseId}>
            {collapsible ? (
              sets.length > 0 ? (
                <button className="log-head" aria-expanded={expanded.has(p.exerciseId)} onClick={() => toggle(p.exerciseId)}>
                  <span className="name">{ex.name}</span>
                  <span className="count">{sets.length === 1 ? '1 set' : `${sets.length} sets`}</span>
                </button>
              ) : (
                <div className="log-head">
                  <span className="name">{ex.name}</span>
                  <span className="count">{session.skipped.includes(p.exerciseId) ? 'Skipped' : 'Not logged'}</span>
                </div>
              )
            ) : (
              <>
                <h3>{ex.name}</h3>
                {sets.length === 0 && <p className="muted small">{session.skipped.includes(p.exerciseId) ? 'Skipped' : 'Not logged'}</p>}
              </>
            )}
            {(!collapsible || expanded.has(p.exerciseId)) && sets.map((s) => <SetRow key={s.setIndex} set={s} planned={p} onClick={() => setEditing(s)} />)}
          </div>
        );
      })}
      {live && (
        <SetSheet
          set={live}
          dumbbells={dumbbells}
          onSave={(patch) => onEdit(live.exerciseId, live.setIndex, patch)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
