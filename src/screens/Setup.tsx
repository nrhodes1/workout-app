import { useRef, useState } from 'react';
import { AccountSection } from '../cloud/AccountSection';
import { CalendarSettings } from '../calendar/CalendarSettings';
import { ReminderSettings } from '../notify/ReminderSettings';
import { Stepper } from '../components/Stepper';
import { useInstall } from '../components/useInstall';
import { WEEKDAY_ORDER, WEEKDAY_SHORT } from '../lib/dates';
import {
  MAX_DAYS,
  MIN_DAYS,
  WEEKDAY_PRESETS,
  defaultState,
  exportJson,
  normalizeSettings,
  parseImport,
} from '../lib/state';
import type { Settings } from '../lib/types';
import { useStore } from '../store';

export function Setup() {
  const { state, today, update, replace } = useStore();
  const { settings } = state;
  const install = useInstall();
  const [weight, setWeight] = useState('');
  const [body, setBody] = useState<string | null>(null); // text being typed; null shows the saved value
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const set = (patch: Partial<Settings>) =>
    update((s) => ({ ...s, settings: normalizeSettings({ ...s.settings, ...patch }) }));

  const addWeight = () => {
    const w = parseFloat(weight);
    if (!Number.isFinite(w) || w <= 0 || w > 500) return;
    set({ dumbbellsLb: [...settings.dumbbellsLb, Math.round(w * 2) / 2] });
    setWeight('');
  };

  const toggleDay = (d: number) => {
    const has = settings.trainingWeekdays.includes(d);
    if (has && settings.trainingWeekdays.length <= MIN_DAYS) return;
    if (!has && settings.trainingWeekdays.length >= MAX_DAYS) return;
    set({ trainingWeekdays: has ? settings.trainingWeekdays.filter((x) => x !== d) : [...settings.trainingWeekdays, d] });
  };

  const doExport = () => {
    const blob = new Blob([exportJson(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `strength-planner-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Backup downloaded.');
  };

  const doImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const imported = parseImport(await file.text());
      if (!window.confirm('Replace everything in this app with the backup?')) return;
      replace(imported);
      setMessage('Backup restored.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not read that file.');
    } finally {
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const doReset = () => {
    if (!window.confirm('Erase all workouts, history and settings? This cannot be undone.')) return;
    replace(defaultState(today));
    setMessage('Everything was reset.');
  };

  return (
    <div className="page">
      <header>
        <p className="eyebrow">Profile</p>
        <h1 style={{ marginTop: 10 }}>Set-up</h1>
      </header>

      <AccountSection />

      <section className="section">
        <span className="eyebrow">Equipment</span>
        <span className="eyebrow sub-eyebrow">Dumbbells</span>
        <div className="chips">
          {settings.dumbbellsLb.length === 0 && <span className="muted">None: workouts will be bodyweight and pull-up bar only.</span>}
          {settings.dumbbellsLb.map((w) => (
            <span className="db-chip" key={w}>
              {w} lbs
              <button aria-label={`Remove ${w} lb dumbbell`} onClick={() => set({ dumbbellsLb: settings.dumbbellsLb.filter((x) => x !== w) })}>
                ×
              </button>
            </span>
          ))}
        </div>
        <form
          className="add-row"
          onSubmit={(e) => {
            e.preventDefault();
            addWeight();
          }}
        >
          <input
            className="input"
            inputMode="decimal"
            placeholder="Add a weight, e.g. 27.5"
            aria-label="Dumbbell weight in pounds"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
          <button className="btn small" type="submit" style={{ width: 'auto' }}>
            Add
          </button>
        </form>
        <div className="field" style={{ marginTop: 8 }}>
          <div>
            <div className="lbl">Pull-up bar</div>
            <div className="hint">Unlocks pull-ups, chin-ups, hanging raises</div>
          </div>
          <button
            className="toggle"
            role="switch"
            aria-checked={settings.hasPullUpBar}
            aria-label="Pull-up bar"
            onClick={() => set({ hasPullUpBar: !settings.hasPullUpBar })}
          />
        </div>
        <div className="field">
          <div>
            <div className="lbl">Bench</div>
            <div className="hint">Unlocks bench press, incline work, step-ups, dips, Bulgarian split squats</div>
          </div>
          <button
            className="toggle"
            role="switch"
            aria-checked={settings.hasBench}
            aria-label="Bench"
            onClick={() => set({ hasBench: !settings.hasBench })}
          />
        </div>
      </section>

      <section className="section">
        <span className="eyebrow">Body weight</span>
        <div className="add-row" style={{ marginTop: 14, alignItems: 'center' }}>
          <input
            className="input"
            style={{ maxWidth: 160 }}
            inputMode="decimal"
            placeholder="Not set"
            aria-label="Body weight in pounds"
            value={body ?? (settings.bodyWeightLb ?? '')}
            onChange={(e) => setBody(e.target.value)}
            onBlur={() => {
              if (body === null) return;
              set({ bodyWeightLb: parseFloat(body) || null });
              setBody(null);
            }}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
          <span className="muted">lb</span>
        </div>
      </section>

      <section className="section">
        <span className="eyebrow">Training</span>
        <div style={{ marginTop: 16, display: 'grid', gap: 20 }}>
          <Stepper
            label="Days per week"
            value={settings.daysPerWeek}
            min={MIN_DAYS}
            max={MAX_DAYS}
            onChange={(n) => set({ trainingWeekdays: WEEKDAY_PRESETS[n] })}
            compact
          />
          <div>
            <span className="eyebrow">Training days</span>
            <div className="weekdays">
              {WEEKDAY_ORDER.map((d) => (
                <button key={d} aria-pressed={settings.trainingWeekdays.includes(d)} onClick={() => toggleDay(d)}>
                  {WEEKDAY_SHORT[d]}
                </button>
              ))}
            </div>
          </div>
          <Stepper label="Workout length" unit="minutes" value={settings.targetMinutes} min={15} max={120} step={5} onChange={(n) => set({ targetMinutes: n })} compact />
        </div>
      </section>

      <ReminderSettings />

      <CalendarSettings />

      <section className="section">
        <span className="eyebrow">Data</span>
        <p className="muted small" style={{ margin: '14px 0' }}>
          Everything is stored in this browser only. Export a backup now and then.
        </p>
        <div className="btn-row">
          <button className="btn" onClick={doExport}>
            Export backup (JSON)
          </button>
          <button className="btn" onClick={() => fileInput.current?.click()}>
            Import backup
          </button>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => void doImport(e.target.files?.[0])} />
          <button className="btn quiet" onClick={doReset}>
            Reset everything
          </button>
        </div>
        {message && (
          <p className="note" role="status" style={{ marginTop: 14 }}>
            {message}
          </p>
        )}
      </section>

      {!install.installed && (install.canPrompt || install.iosHint) && (
        <section className="section">
          <span className="eyebrow">Install</span>
          {install.canPrompt ? (
            <button className="btn" style={{ marginTop: 14 }} onClick={install.install}>
              Install app
            </button>
          ) : (
            <p className="muted small" style={{ marginTop: 14 }}>
              On iPhone: tap Share, then Add to Home Screen.
            </p>
          )}
        </section>
      )}

      <section className="section">
        <span className="eyebrow">Feedback</span>
        <a className="btn" style={{ marginTop: 14 }} href="mailto:nickyarhodes@gmail.com?subject=Feedback%20on%20Trainer%20App">
          Send feedback
        </a>
      </section>
    </div>
  );
}
