import type { ReminderPrefs } from '../lib/types';
import { useStore } from '../store';
import { useNotify } from './NotifyProvider';

type Which = keyof ReminderPrefs;

/** Reminder switch and times, shown in the Profile tab. */
export function ReminderSettings() {
  const { state, update } = useStore();
  const n = useNotify();
  const prefs = state.reminders;

  const set = (which: Which, patch: Partial<ReminderPrefs[Which]>) =>
    update((s) => ({ ...s, reminders: { ...s.reminders, [which]: { ...s.reminders[which], ...patch } } }));

  const row = (which: Which, label: string, hint: string) => (
    <div className="field" key={which}>
      <div>
        <div className="lbl">{label}</div>
        <div className="hint">{hint}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <input
          className="input"
          type="time"
          style={{ width: 142 }}
          aria-label={`${label} time`}
          value={prefs[which].time}
          disabled={!prefs[which].on}
          onChange={(e) => e.target.value && set(which, { time: e.target.value })}
        />
        <button className="toggle" role="switch" aria-checked={prefs[which].on} aria-label={label} onClick={() => set(which, { on: !prefs[which].on })} />
      </div>
    </div>
  );

  const unavailable: Partial<Record<typeof n.availability, string>> = {
    'needs-install': 'Reminders on iPhone need the app on your Home Screen. In Safari tap Share, then Add to Home Screen, and open it from there.',
    unsupported: "This browser can't show push notifications.",
    'not-configured': "Reminders aren't switched on in this build. See SETUP.md.",
    'needs-account': 'Sign in above to turn on reminders. They are sent from your account, so they can reach you when the app is closed.',
  };

  return (
    <section className="section">
      <span className="eyebrow">Reminders</span>
      {n.availability !== 'ready' ? (
        <p className="muted small" style={{ marginTop: 14 }}>
          {unavailable[n.availability]}
        </p>
      ) : (
        <>
          <div className="field" style={{ marginTop: 6 }}>
            <div>
              <div className="lbl">Workout reminders</div>
              <div className="hint">On this device</div>
            </div>
            <button
              className="toggle"
              role="switch"
              aria-checked={n.subscribed}
              aria-label="Workout reminders"
              disabled={n.busy}
              onClick={() => void (n.subscribed ? n.disable() : n.enable())}
            />
          </div>
          {n.subscribed && (
            <>
              {row('evening', 'Night before', 'The evening before a workout day')}
              {row('morning', 'Morning of', 'On the day of a workout')}
              <div style={{ marginTop: 14 }}>
                <button className="btn small" disabled={n.busy} onClick={() => void n.sendTest()}>
                  Send a test
                </button>
              </div>
            </>
          )}
          {n.error && (
            <p className="note" role="alert" style={{ marginTop: 14 }}>
              {n.error}
            </p>
          )}
          {n.notice && (
            <p className="note" role="status" style={{ marginTop: 14 }}>
              {n.notice}
            </p>
          )}
        </>
      )}
    </section>
  );
}
