import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { SessionLog } from '../components/SessionLog';
import { Sheet, SetSheet } from '../components/SetSheet';
import { WorkoutList } from '../components/WorkoutList';
import { Stepper, dumbbellStep } from '../components/Stepper';
import { getExercise, requiresDumbbell, sideUnit, weightUnit } from '../data/exercises';
import { weightLabel } from '../lib/builder';
import { FigurePlayer } from '../figures/FigurePlayer';
import { settingsFor } from '../lib/planner';
import { formatLast, lastPerformance } from '../lib/progression';
import {
  activeSessionKey,
  completeSession,
  discardSession,
  editSet,
  logSet,
  sessionVolume,
  setCursor,
  setsFor,
} from '../lib/session';
import type { LoggedSet, PlannedExercise, Session } from '../lib/types';
import { useStore } from '../store';

function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const request = async () => {
      try {
        lock = (await navigator.wakeLock?.request('screen')) ?? null;
      } catch {
        // Not supported or denied: the workout still works.
      }
    };
    void request();
    const onVisible = () => document.visibilityState === 'visible' && void request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => undefined);
    };
  }, []);
}

export function Workout() {
  const { state, today } = useStore();
  const navigate = useNavigate();
  // The workout in progress today: the first one, or an extra workout after it.
  const sid = activeSessionKey(state, today);
  const session = sid ? state.sessions[sid] : undefined;
  const active = !!session && !session.completedAt;
  const [listOpen, setListOpen] = useState(false);

  useWakeLock();
  useEffect(() => {
    if (!active) navigate('/', { replace: true });
  }, [active, navigate]);

  if (!sid || !session || !active) return null;
  return (
    <div className="workout">
      <div className="workout-inner">
        {session.cursor >= session.planned.length ? (
          <Summary sid={sid} session={session} />
        ) : (
          <ExerciseView key={session.cursor} sid={sid} session={session} index={session.cursor} onOpenList={() => setListOpen(true)} />
        )}
      </div>
      {listOpen && <WorkoutList sid={sid} session={session} onClose={() => setListOpen(false)} />}
    </div>
  );
}

function ExerciseView({ sid, session, index, onOpenList }: { sid: string; session: Session; index: number; onOpenList: () => void }) {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const [exiting, setExiting] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);

  const planned = session.planned[index];
  const ex = getExercise(planned.exerciseId);
  const timed = ex.kind === 'timed';
  const logged = setsFor(session, ex.id);
  const loggedIdx = new Set(logged.map((s) => s.setIndex));
  let current: number | null = null;
  for (let i = 0; i < planned.sets; i++) {
    if (!loggedIdx.has(i)) {
      current = i;
      break;
    }
  }
  const total = session.planned.reduce((n, p) => n + p.sets, 0);
  const doneSets = session.sets.length;
  const last = formatLast(ex, lastPerformance(state.sessions, ex.id, sid));
  const dumbbells = settingsFor(state, session.date).dumbbellsLb;

  const goTo = (i: number) => update((s) => setCursor(s, sid, i));

  // After the last set the screen stays on this exercise (Next exercise button), so its sets can still be edited.
  const commit = (set: LoggedSet) => update((s) => logSet(s, sid, set));

  const editingSet = editing !== null ? logged.find((s) => s.setIndex === editing) : undefined;
  const prevLogged = logged.length ? logged[logged.length - 1] : undefined;

  return (
    <>
      <div className="w-head">
        <div className="w-top">
          <button className="x-btn" onClick={() => setExiting(true)} aria-label="Exit workout">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </button>
          <button className="count-btn" onClick={onOpenList} aria-label="Show the whole workout">
            Exercise {index + 1} of {session.planned.length}
          </button>
        </div>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={doneSets} aria-label="Workout progress">
          <div style={{ width: `${total ? (doneSets / total) * 100 : 0}%` }} />
        </div>
      </div>

      <div>
        <h1 className="w-title">{ex.name}</h1>
        <div className="set-label" style={{ marginTop: 10 }}>
          {current !== null ? (
            <span className="big">
              Set {current + 1} of {planned.sets}
            </span>
          ) : (
            <span className="big">All {planned.sets} sets logged</span>
          )}
          <span className="muted">
            {timed ? `Target ${planned.seconds}s` : `Target ${planned.repTarget} reps`}
            {sideUnit(ex) ? ` ${sideUnit(ex)}` : ''}
            {requiresDumbbell(ex) ? ` · ${weightLabel(ex.id, planned.suggestedWeightLb)}` : ''}
          </span>
        </div>
        {last && (
          <p className="small muted" style={{ marginTop: 6 }}>
            {last}
          </p>
        )}
        {planned.note && (
          <p className="note small" style={{ marginTop: 10 }}>
            {planned.note}
          </p>
        )}
      </div>

      <FigurePlayer key={ex.id} exerciseId={ex.id} />

      <p className="cue">{ex.cue}</p>

      {/* Pinned to the bottom: the inputs for the current set, then one bar of sets with the action pill in it. */}
      {current !== null ? (
        timed ? (
          <TimedEntry
            key={`${ex.id}-${current}`}
            planned={planned}
            bar={(pill) => <SetBar planned={planned} logged={logged} current={current} timed pill={pill} onEdit={setEditing} />}
            onDone={(seconds) =>
              commit({
                exerciseId: ex.id,
                setIndex: current!,
                weightLb: 0,
                seconds,
                targetSeconds: planned.seconds,
                completedAt: Date.now(),
              })
            }
          />
        ) : (
          <RepEntry
            key={`${ex.id}-${current}`}
            planned={planned}
            setNumber={current + 1}
            startWeight={prevLogged?.weightLb ?? planned.suggestedWeightLb}
            loaded={requiresDumbbell(ex)}
            unit={weightUnit(ex)}
            repsUnit={sideUnit(ex)}
            dumbbells={dumbbells}
            bar={(pill) => <SetBar planned={planned} logged={logged} current={current} timed={false} pill={pill} onEdit={setEditing} />}
            onDone={(reps, weightLb) =>
              commit({
                exerciseId: ex.id,
                setIndex: current!,
                weightLb,
                reps,
                targetReps: planned.repTarget,
                completedAt: Date.now(),
              })
            }
          />
        )
      ) : (
        <Dock>
          <SetBar
            planned={planned}
            logged={logged}
            current={null}
            timed={timed}
            onEdit={setEditing}
            pill={
              <button className="btn primary set-pill" onClick={() => goTo(index + 1)}>
                {index + 1 >= session.planned.length ? (
                  'Finish'
                ) : (
                  <>
                    <span className="wide-only">Next exercise</span>
                    <span className="narrow-only" aria-hidden="true">
                      Next →
                    </span>
                  </>
                )}
              </button>
            }
          />
        </Dock>
      )}

      {editingSet && (
        <SetSheet
          set={editingSet}
          dumbbells={dumbbells}
          onSave={(patch) => update((s) => editSet(s, sid, ex.id, editingSet.setIndex, patch))}
          onClose={() => setEditing(null)}
        />
      )}

      {exiting && (
        <Sheet title="Exit workout" onClose={() => setExiting(false)}>
          <h2>Leave the workout?</h2>
          <div className="btn-row">
            <button className="btn primary" onClick={() => navigate('/')}>
              Save &amp; exit
            </button>
            <button
              className="btn"
              onClick={() => {
                goTo(session.planned.length);
                setExiting(false);
              }}
            >
              Finish now
            </button>
            <button className="btn quiet" onClick={() => setExiting(false)}>
              Keep going
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function RepEntry({
  planned,
  setNumber,
  startWeight,
  loaded,
  unit,
  repsUnit,
  dumbbells,
  bar,
  onDone,
}: {
  planned: PlannedExercise;
  /** 1-based number of the set being logged. */
  setNumber: number;
  startWeight: number;
  loaded: boolean;
  unit: string;
  /** "per arm" and the like, for exercises done one side at a time. */
  repsUnit: string;
  dumbbells: number[];
  /** The set bar, given the action pill to place at the current set. */
  bar: (pill: ReactNode) => ReactNode;
  onDone: (reps: number, weightLb: number) => void;
}) {
  const [reps, setReps] = useState(planned.repTarget ?? 10);
  const [weight, setWeight] = useState(startWeight);
  return (
    <Dock>
      <div style={{ display: 'grid', gridTemplateColumns: loaded ? '1fr 1fr' : '1fr', gap: 12 }}>
        <Stepper label="Reps" unit={repsUnit || undefined} value={reps} onChange={setReps} max={200} compact />
        {loaded && <Stepper label="Weight" unit={unit} value={weight} onChange={setWeight} stepFn={dumbbellStep(dumbbells)} max={500} compact />}
      </div>
      {bar(
        <button className="btn accent set-pill" onClick={() => onDone(reps, loaded ? weight : 0)}>
          Complete set {setNumber}
        </button>,
      )}
    </Dock>
  );
}

function TimedEntry({
  planned,
  bar,
  onDone,
}: {
  planned: PlannedExercise;
  bar: (pill: ReactNode) => ReactNode;
  onDone: (seconds: number) => void;
}) {
  const target = planned.seconds ?? 30;
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const finished = useRef(false);

  useEffect(() => {
    if (startedAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [startedAt]);

  const elapsed = startedAt === null ? 0 : (now - startedAt) / 1000;
  const remaining = Math.max(0, Math.ceil(target - elapsed));

  useEffect(() => {
    if (startedAt !== null && elapsed >= target && !finished.current) {
      finished.current = true;
      navigator.vibrate?.(200);
      onDone(target);
    }
  }, [startedAt, elapsed, target, onDone]);

  const stop = () => {
    if (finished.current) return;
    finished.current = true;
    onDone(Math.min(target, Math.max(1, Math.floor(elapsed))));
  };

  return (
    <Dock>
      <div className="countdown" role="timer" aria-live="off">
        {startedAt === null ? target : remaining}
        <small>s</small>
      </div>
      {bar(
        startedAt === null ? (
          <button
            className="btn accent set-pill"
            onClick={() => {
              const t = Date.now();
              setNow(t);
              setStartedAt(t);
            }}
          >
            Start
          </button>
        ) : (
          <button className="btn set-pill" onClick={stop}>
            Stop &amp; log {Math.min(target, Math.floor(elapsed))}s
          </button>
        ),
      )}
    </Dock>
  );
}

/**
 * Fixed to the bottom of the screen. It reports its height so the scrolling content above can leave room for it.
 */
function Dock({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const root = el?.closest<HTMLElement>('.workout');
    if (!el || !root) return;
    const sync = () => root.style.setProperty('--dock-h', `${el.offsetHeight}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--dock-h');
    };
  }, []);
  return (
    <div className="w-dock" ref={ref}>
      <div className="w-dock-inner">{children}</div>
    </div>
  );
}

/**
 * Every set of the exercise in one row: the action pill sits at the current set (or after the last one once all are
 * logged), logged sets are circles showing reps over weight that open the edit sheet, and sets still to come are
 * disabled outlines.
 */
function SetBar({
  planned,
  logged,
  current,
  timed,
  pill,
  onEdit,
}: {
  planned: PlannedExercise;
  logged: LoggedSet[];
  current: number | null;
  timed: boolean;
  pill: ReactNode;
  onEdit: (setIndex: number) => void;
}) {
  const items: ReactNode[] = [];
  for (let i = 0; i < planned.sets; i++) {
    if (i === current) {
      items.push(<Fragment key="pill">{pill}</Fragment>);
      continue;
    }
    const s = logged.find((x) => x.setIndex === i);
    if (!s) {
      items.push(
        <button key={i} className="set-dot" disabled aria-label={`Set ${i + 1}, not done yet`}>
          {i + 1}
        </button>,
      );
      continue;
    }
    const main = timed ? `${s.seconds}s` : String(s.reps);
    const weight = !timed && s.weightLb > 0 ? s.weightLb : null;
    items.push(
      <button
        key={i}
        className={`set-dot logged${s.edited ? ' edited-set' : ''}`}
        onClick={() => onEdit(i)}
        aria-label={`Edit set ${i + 1}: ${main}${timed ? '' : ' reps'}${weight ? ` at ${weight} lb` : ''}`}
      >
        <span className="r">{main}</span>
        {weight !== null && <span className="w">{weight} lbs</span>}
      </button>,
    );
  }
  if (current === null) items.push(<Fragment key="pill">{pill}</Fragment>);
  return (
    <div className="set-bar" role="group" aria-label="Sets">
      {items}
    </div>
  );
}

function Summary({ sid, session }: { sid: string; session: Session }) {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const exercisesDone = new Set(session.sets.map((s) => s.exerciseId)).size;
  return (
    <>
      <div className="w-head">
        <div className="w-top">
          <button className="btn small" onClick={() => update((s) => setCursor(s, sid, session.planned.length - 1))}>
            Back
          </button>
          <span className="eyebrow">Summary</span>
        </div>
      </div>
      <div>
        <h1>{session.type} done</h1>
      </div>
      <div className="stats">
        <div className="stat">
          <div className="num">{session.sets.length}</div>
          <div className="eyebrow">Sets</div>
        </div>
        <div className="stat">
          <div className="num">{sessionVolume(session, state.settings.bodyWeightLb ?? 0).toLocaleString()}</div>
          <div className="eyebrow">Volume lb</div>
        </div>
        <div className="stat">
          <div className="num">{exercisesDone}</div>
          <div className="eyebrow">Exercises</div>
        </div>
      </div>
      <SessionLog
        session={session}
        dumbbells={settingsFor(state, session.date).dumbbellsLb}
        onEdit={(id, i, patch) => update((s) => editSet(s, sid, id, i, patch))}
      />
      <button
        className="btn accent done-btn"
        onClick={() => {
          update((s) => (session.sets.length === 0 ? discardSession(s, sid) : completeSession(s, sid, Date.now())));
          navigate('/', { replace: true });
        }}
      >
        Finish workout
      </button>
    </>
  );
}
