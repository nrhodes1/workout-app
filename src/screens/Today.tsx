import { useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExerciseDetail } from '../components/ExerciseDetail';
import { MuscleMap } from '../components/MuscleMap';
import { SessionLog } from '../components/SessionLog';
import { Sheet } from '../components/SetSheet';
import { useInstall } from '../components/useInstall';
import { getExercise } from '../data/exercises';
import { ExerciseThumb } from '../figures/ExerciseFigure';
import { hasFigure } from '../figures/model';
import { describeTarget, weightLabel } from '../lib/builder';
import { cheerFor } from '../lib/cheer';
import { formatLong, formatShort } from '../lib/dates';
import { buildSchedule, changeTodayType, isTrainingWeekday, planFor, restToday, skipToday, trainToday } from '../lib/planner';
import { formatLast, lastPerformance } from '../lib/progression';
import { streak as computeStreak } from '../lib/streak';
import {
  activeSessionKey,
  cancelExtra,
  chooseExtra,
  editSet,
  resetGear,
  sessionVolume,
  sessionsOn,
  setTodayMinutes,
  startExtraSession,
  startSession,
  toggleGear,
  type GearItem,
} from '../lib/session';
import { EXTRA_TYPES, ROTATION_ORDER, type PlannedExercise, type PlannedWorkout, type Session, type Settings, type WorkoutType, type GearOverride } from '../lib/types';
import { useStore } from '../store';

// Plans top out at 8 exercises (about an hour), so longer options would not add anything.
const MINUTE_OPTIONS = Array.from({ length: 10 }, (_, i) => 15 + i * 5); // 15–60

export function Today() {
  const { state, today, update } = useStore();
  const navigate = useNavigate();
  const install = useInstall();
  const [picking, setPicking] = useState(false);

  const schedule = useMemo(() => buildSchedule(state, today, 28), [state, today]);
  const slot = schedule.find((s) => s.date === today);
  const next = schedule.find((s) => s.date > today);
  const primary = state.sessions[today];
  const activeKey = activeSessionKey(state, today);
  const active = activeKey ? state.sessions[activeKey] : undefined;
  const doneToday = sessionsOn(state, today).filter(([, s]) => s.completedAt);
  const extra = state.extra?.date === today ? state.extra : null;

  const plan = useMemo(() => {
    if (activeKey) return null;
    if (primary?.completedAt) return extra ? planFor(state, { date: today, type: extra.type, occurrence: 0 }) : null;
    return slot && !primary ? planFor(state, slot) : null;
  }, [state, slot, primary, activeKey, extra, today]);

  const streak = useMemo(() => computeStreak(state, today), [state, today]);
  // One small label opposite the date; hidden while there is no streak.
  const streakLabel = <StreakLabel current={streak.current} />;
  const dateLine = (text: string) => (
    <div className="date-line">
      <p className="eyebrow">{text}</p>
      {streakLabel}
    </div>
  );

  const beginWorkout = () => {
    update((s) => startSession(s, today, Date.now()));
    navigate('/workout');
  };
  const beginExtra = () => {
    update((s) => startExtraSession(s, today, Date.now()));
    navigate('/workout');
  };

  const minutes = state.minutes?.date === today ? state.minutes.value : state.settings.targetMinutes;
  const nextLine = next ? `Next: ${next.type}, ${formatShort(next.date)}` : 'No upcoming training days';
  const showInstall = !install.installed && !install.dismissed && (install.canPrompt || install.iosHint);

  const banner = showInstall && (
    <div className="banner">
      <span>{install.canPrompt ? 'Install this app for full-screen, offline use.' : 'To install: tap Share, then Add to Home Screen.'}</span>
      <span style={{ display: 'flex', gap: 12 }}>
        {install.canPrompt && (
          <button className="link" onClick={install.install}>
            Install
          </button>
        )}
        <button className="link" onClick={install.dismiss} aria-label="Dismiss install hint">
          Dismiss
        </button>
      </span>
    </div>
  );

  // ---- In progress (the first workout or an extra one) ----
  if (active) {
    const done = new Set(active.sets.map((s) => s.exerciseId));
    const finished = active.planned.filter((p) => done.has(p.exerciseId) || active.skipped.includes(p.exerciseId)).length;
    return (
      <div className="page">
        <header>
          {dateLine(`${formatLong(today)} · ${activeKey !== today ? 'Extra workout · ' : ''}In progress`)}
          <h1 style={{ marginTop: 10 }}>{active.type}</h1>
          <p className="muted" style={{ marginTop: 10 }}>
            {finished} of {active.planned.length} exercises touched
          </p>
        </header>
        <button className="btn accent" onClick={() => navigate('/workout')}>
          Resume workout
        </button>
        <PlanList items={active.planned} doneIds={done} />
        {banner}
      </div>
    );
  }

  // ---- Extra workout chosen, not started ----
  if (primary?.completedAt && extra && plan) {
    return (
      <div className="page">
        <PlannedView
          eyebrow={dateLine(`${formatLong(today)} · Extra workout`)}
          plan={plan}
          minutes={minutes}
          onType={(type) => update((s) => chooseExtra(s, today, type))}
          onMinutes={(n) => update((s) => setTodayMinutes(s, today, n))}
          sessions={state.sessions}
          settings={state.settings}
          gear={state.gear?.date === today ? state.gear : null}
          onGear={(item) => update((s) => toggleGear(s, today, item))}
          onResetGear={() => update(resetGear)}
          onStart={beginExtra}
        />
        <div className="btn-row">
          <button
            className="btn accent"
            onClick={beginExtra}
          >
            Start workout
          </button>
          <button className="btn quiet" onClick={() => update(cancelExtra)}>
            Cancel
          </button>
        </div>
        {banner}
      </div>
    );
  }

  // ---- Completed ----
  if (primary?.completedAt) {
    return (
      <div className="page">
        <header>
          {dateLine(`${formatLong(today)} · Done`)}
          <h1 style={{ marginTop: 10 }}>{primary.type}</h1>
          <p className="cheer">{cheerFor(doneToday[doneToday.length - 1]?.[1].completedAt ?? primary.completedAt)}</p>
        </header>

        <button className="btn accent" onClick={() => setPicking(true)}>
          Do another workout
        </button>

        {doneToday.map(([key, session], i) => (
          <SessionSummary
            key={key}
            heading={i === 0 ? null : `Extra workout · ${session.type}`}
            session={session}
            dumbbells={state.settings.dumbbellsLb}
            bodyWeightLb={state.settings.bodyWeightLb ?? 0}
            onEdit={(id, idx, patch) => update((s) => editSet(s, key, id, idx, patch))}
          />
        ))}
        <p className="muted">{nextLine}</p>
        {banner}

        {picking && (
          <TypePicker
            upNext={state.rotation.order[state.rotation.pointer % state.rotation.order.length]}
            onPick={(type) => {
              update((s) => chooseExtra(s, today, type));
              setPicking(false);
            }}
            onClose={() => setPicking(false)}
          />
        )}
      </div>
    );
  }

  // ---- Rescheduled / rest ----
  if (!slot || !plan) {
    const moved = !!state.rescheduled[today];
    return (
      <div className="page">
        <header>
          {dateLine(formatLong(today))}
          <h1 style={{ marginTop: 10 }}>{moved ? 'Moved' : 'Rest day'}</h1>
        </header>
        <p className="big-quote">
          {moved
            ? `${state.rescheduled[today]} slid to your next training day. Everything after it moved with it.`
            : 'Recovery is where the muscle gets built. Walk, stretch, eat well.'}
        </p>
        <p className="muted">{nextLine}</p>
        <button className="btn" onClick={() => update((s) => trainToday(s, today))}>
          Train anyway
        </button>
        {banner}
      </div>
    );
  }

  // ---- Planned ----
  return (
    <div className="page">
      <PlannedView
        eyebrow={dateLine(formatLong(today))}
        plan={plan}
        minutes={minutes}
        onType={(type) => update((s) => changeTodayType(s, today, type))}
        onMinutes={(n) => update((s) => setTodayMinutes(s, today, n))}
        sessions={state.sessions}
        settings={state.settings}
        gear={state.gear?.date === today ? state.gear : null}
        onGear={(item) => update((s) => toggleGear(s, today, item))}
        onResetGear={() => update(resetGear)}
        onStart={beginWorkout}
      />
      <div className="btn-row">
        <button
          className="btn accent"
          onClick={beginWorkout}
        >
          Start workout
        </button>
        {isTrainingWeekday(state, today) ? (
          <button className="btn quiet" onClick={() => update((s) => skipToday(s, today))}>
            Not today
          </button>
        ) : (
          // Trained on a scheduled rest day by choice: changing your mind just goes back to resting.
          <button className="btn quiet" onClick={() => update((s) => restToday(s, today))}>
            Rest day
          </button>
        )}
      </div>
      {banner}
    </div>
  );
}

/** The streak as one small line of text. Nothing is shown until there is one. */
function StreakLabel({ current }: { current: number }) {
  if (current < 1) return null;
  return (
    <span className="streak-label" role="status" aria-label={`${current} day streak`}>
      {current} day streak
    </span>
  );
}

/** A workout that has not started: type and length dropdowns, equipment, the exercise list. */
function PlannedView({
  eyebrow,
  plan,
  minutes,
  onType,
  onMinutes,
  sessions,
  settings,
  gear,
  onGear,
  onResetGear,
  onStart,
}: {
  eyebrow: ReactNode;
  plan: PlannedWorkout;
  minutes: number;
  onType: (type: WorkoutType) => void;
  onMinutes: (minutes: number) => void;
  sessions: Parameters<typeof lastPerformance>[0];
  settings: Settings;
  gear: GearOverride | null;
  onGear: (item: GearItem) => void;
  onResetGear: () => void;
  onStart: () => void;
}) {
  const options = MINUTE_OPTIONS.includes(minutes) ? MINUTE_OPTIONS : [...MINUTE_OPTIONS, minutes].sort((a, b) => a - b);
  return (
    <>
      <header>
        {eyebrow}
        <div className="select-line">
          <label className="type-select-wrap">
            <span className="sr-only">Workout type</span>
            <select className="type-select" value={plan.type} onChange={(e) => onType(e.target.value as WorkoutType)}>
              <optgroup label="Rotation">
                {ROTATION_ORDER.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </optgroup>
              <optgroup label="Other">
                {EXTRA_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </optgroup>
            </select>
          </label>
          <label className="dur-select-wrap">
            <span className="sr-only">Workout length</span>
            <select className="dur-select" value={minutes} onChange={(e) => onMinutes(Number(e.target.value))}>
              {options.map((m) => (
                <option key={m} value={m}>
                  {m} min
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <MuscleMap exerciseIds={plan.exercises.map((p) => p.exerciseId)} />

      <button className="btn accent" onClick={onStart}>
        Start workout
      </button>

      <EquipmentPanel plan={plan} settings={settings} gear={gear} onToggle={onGear} onReset={onResetGear} />

      <section className="section">
        <span className="eyebrow">Exercises</span>
        <PlanList items={plan.exercises} sessions={sessions} />
      </section>

    </>
  );
}

/**
 * Everything you own, switchable off for today only (no bar at the gym, a dumbbell in use). The plan
 * regenerates without it; defaults in Set-up are untouched. A dot marks what today's plan uses.
 */
function EquipmentPanel({
  plan,
  settings,
  gear,
  onToggle,
  onReset,
}: {
  plan: PlannedWorkout;
  settings: Settings;
  gear: GearOverride | null;
  onToggle: (item: GearItem) => void;
  onReset: () => void;
}) {
  const used = new Set(plan.exercises.flatMap((p) => getExercise(p.exerciseId).equipment));
  const weightsUsed = new Set(
    plan.exercises.filter((p) => getExercise(p.exerciseId).equipment.includes('dumbbell')).map((p) => p.suggestedWeightLb),
  );
  const chip = (key: string, label: string, off: boolean, inUse: boolean, item: GearItem) => (
    <button
      key={key}
      className={`chip toggle-chip${off ? ' off' : inUse ? '' : ' unused'}`}
      aria-pressed={!off}
      aria-label={`${label}: ${off ? 'off' : 'on'} today`}
      onClick={() => onToggle(item)}
    >
      {inUse && !off && <span className="use-dot" aria-hidden="true" />}
      {label}
    </button>
  );
  return (
    <section className="section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, paddingBottom: 10, borderBottom: '1px solid var(--ink)' }}>
        <span className="eyebrow">Equipment</span>
        {gear && (
          <button className="link small" onClick={onReset}>
            Reset
          </button>
        )}
      </div>
      {(settings.hasPullUpBar || settings.hasBench) && (
        <div className="chips">
          {settings.hasPullUpBar && chip('bar', 'Pull-up bar', !!gear?.barOff, used.has('pullup-bar'), { kind: 'bar' })}
          {settings.hasBench && chip('bench', 'Bench', !!gear?.benchOff, used.has('bench'), { kind: 'bench' })}
        </div>
      )}
      {settings.dumbbellsLb.length > 0 && (
        <>
          <span className="eyebrow sub-eyebrow">Dumbbells</span>
          <div className="chips">
            {[...settings.dumbbellsLb]
              .sort((a, b) => a - b)
              .map((w) => chip(`db${w}`, `${w} lbs`, !!gear?.dumbbellsOff.includes(w), weightsUsed.has(w), { kind: 'dumbbell', lb: w }))}
          </div>
        </>
      )}
    </section>
  );
}

function SessionSummary({
  heading,
  session,
  dumbbells,
  bodyWeightLb,
  onEdit,
}: {
  heading: string | null;
  session: Session;
  dumbbells: number[];
  bodyWeightLb: number;
  onEdit: (exerciseId: string, setIndex: number, patch: { reps?: number; seconds?: number; weightLb?: number }) => void;
}) {
  const mins = Math.max(1, Math.round(((session.completedAt ?? session.startedAt) - session.startedAt) / 60000));
  return (
    <section style={{ display: 'grid', gap: 20 }}>
      {heading && <h2>{heading}</h2>}
      <div className="stats">
        <div className="stat">
          <div className="num">{session.sets.length}</div>
          <div className="eyebrow">Sets</div>
        </div>
        <div className="stat">
          <div className="num">{sessionVolume(session, bodyWeightLb).toLocaleString()}</div>
          <div className="eyebrow">Volume lb</div>
        </div>
        <div className="stat">
          <div className="num">{mins}</div>
          <div className="eyebrow">Minutes</div>
        </div>
      </div>
      <div className="section">
        <span className="eyebrow">Log</span>
        <div style={{ marginTop: 8 }}>
          <SessionLog session={session} dumbbells={dumbbells} onEdit={onEdit} collapsible />
        </div>
      </div>
    </section>
  );
}

/** Chooses the type for an extra workout. */
function TypePicker({ upNext, onPick, onClose }: { upNext: WorkoutType; onPick: (t: WorkoutType) => void; onClose: () => void }) {
  const choice = (t: WorkoutType) => (
    <button key={t} className="btn" onClick={() => onPick(t)} style={{ flexDirection: 'column', gap: 2 }}>
      {t}
      {t === upNext && <span className="eyebrow">Up next</span>}
    </button>
  );
  return (
    <Sheet title="Do another workout" onClose={onClose}>
      <div>
        <span className="eyebrow">Another workout today</span>
        <h2 style={{ marginTop: 6 }}>What kind?</h2>
        <p className="muted small" style={{ marginTop: 8 }}>
          Picking a rotation workout moves your plan along. Other types leave the rotation where it is.
        </p>
      </div>
      <div>
        <span className="eyebrow">Rotation</span>
        <div className="picker-grid">{ROTATION_ORDER.map(choice)}</div>
      </div>
      <div>
        <span className="eyebrow">Other</span>
        <div className="picker-grid">{EXTRA_TYPES.map(choice)}</div>
      </div>
      <button className="btn quiet" onClick={onClose}>
        Cancel
      </button>
    </Sheet>
  );
}

function PlanList({
  items,
  doneIds,
  sessions,
}: {
  items: PlannedExercise[];
  doneIds?: Set<string>;
  sessions?: Parameters<typeof lastPerformance>[0];
}) {
  const [detail, setDetail] = useState<string | null>(null);
  return (
    <>
      <ol className="ex-list">
        {items.map((p, i) => {
          const ex = getExercise(p.exerciseId);
          const w = weightLabel(p.exerciseId, p.suggestedWeightLb);
          const last = sessions ? formatLast(ex, lastPerformance(sessions, p.exerciseId)) : null;
          return (
            <li key={p.exerciseId} className={`ex-row${doneIds?.has(p.exerciseId) ? ' done' : ''}`}>
              <span className="idx">{i + 1}</span>
              <button
                className={`name link-name${hasFigure(p.exerciseId) ? '' : ' no-thumb'}`}
                onClick={() => setDetail(p.exerciseId)}
                aria-label={`${ex.name}: form details`}
              >
                <ExerciseThumb exerciseId={p.exerciseId} className="ex-thumb" />
                {ex.name}
              </button>
              <span className="detail">
                {describeTarget(p)}
                {w && <span className="load">{w}</span>}
              </span>
              {(p.note || last) && <span className="sub">{[last, p.note].filter(Boolean).join(' · ')}</span>}
            </li>
          );
        })}
      </ol>
      {detail && <ExerciseDetail exerciseId={detail} onClose={() => setDetail(null)} />}
    </>
  );
}
