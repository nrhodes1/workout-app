import { useState } from 'react';
import { formatShort, toDateStr } from '../lib/dates';
import { useStore } from '../store';
import { Sheet } from '../components/SetSheet';
import { useCloud } from './CloudProvider';
import { MIN_PASSWORD } from './client';
import { friendlyError } from './errors';
import { describe as summarize } from './sync';

const timeAgo = (ms: number) => {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 10) return 'just now';
  if (s < 60) return `${s} seconds ago`;
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  return new Date(ms).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};

/** Sign-in, sync status and sign-out. */
export function AccountSection() {
  const cloud = useCloud();
  const [open, setOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  return (
    <section className="section">
      <span className="eyebrow">Account</span>
      {cloud.status === 'unconfigured' && (
        <p className="muted small" style={{ marginTop: 14 }}>
          Cloud backup isn&apos;t switched on in this build, so your data lives on this device only. Export a backup below now and then.
        </p>
      )}
      {cloud.status === 'loading' && (
        <p className="muted small" style={{ marginTop: 14 }}>
          Checking your account…
        </p>
      )}

      {cloud.status === 'signed-out' && (
        <div style={{ marginTop: 14 }}>
          <p className="muted small" style={{ marginBottom: 12 }}>
            Create an account to back up your workouts and pick them up on any device. Your data stays on this device either way.
          </p>
          <button className="btn" onClick={() => setOpen(true)}>
            Sign in or create account
          </button>
          {open && <SignIn onClose={() => setOpen(false)} />}
        </div>
      )}

      {cloud.status === 'signed-in' && (
        <div style={{ marginTop: 14, display: 'grid', gap: 12 }}>
          <div className="field" style={{ borderBottom: 0, minHeight: 0, padding: 0 }}>
            <div>
              <div className="lbl">{cloud.email ?? 'Signed in'}</div>
              <div className="hint" role="status">
                {cloud.sync === 'syncing' && 'Backing up…'}
                {cloud.sync === 'synced' && cloud.lastSynced && `Backed up ${timeAgo(cloud.lastSynced)}`}
                {cloud.sync === 'idle' && (cloud.conflict ? 'Waiting for you to choose which copy to keep' : 'Signed in')}
                {cloud.sync === 'offline' && 'Offline: changes are saved here and will back up when you are back online'}
                {cloud.sync === 'error' && `Couldn't back up: ${friendlyError(cloud.error ?? 'unknown error')}`}
              </div>
            </div>
          </div>
          <div className="btn-row two">
            <button className="btn small" style={{ width: '100%' }} onClick={() => void cloud.syncNow()}>
              Back up now
            </button>
            <button className="btn small" style={{ width: '100%' }} onClick={() => void cloud.signOut()}>
              Sign out
            </button>
          </div>
          <button className="btn quiet" onClick={() => setPasswordOpen(true)}>
            Change password
          </button>
          {passwordOpen && <ChangePassword onClose={() => setPasswordOpen(false)} />}
          <p className="muted small">Signing out keeps the data on this device; it just stops syncing.</p>
        </div>
      )}
    </section>
  );
}

/** Email and password: sign in, or create the account the first time. */
function SignIn({ onClose }: { onClose: () => void }) {
  const cloud = useCloud();
  const [mode, setMode] = useState<'signin' | 'create'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const creating = mode === 'create';

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      if (creating) {
        const result = await cloud.signUp(email.trim(), password);
        if (result === 'confirm') {
          setNotice('Almost there. We emailed you a confirmation link. Confirm it, then come back and sign in.');
          setMode('signin');
          return;
        }
      } else {
        await cloud.signIn(email.trim(), password);
      }
      onClose();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet title={creating ? 'Create account' : 'Sign in'} onClose={onClose}>
      <div>
        <span className="eyebrow">{creating ? 'New here' : 'Welcome back'}</span>
        <h2 style={{ marginTop: 6 }}>{creating ? 'Create your account' : 'Sign in'}</h2>
      </div>
      {notice && (
        <p className="note" role="status">
          {notice}
        </p>
      )}
      <form
        style={{ display: 'grid', gap: 12 }}
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <input className="input" type="email" inputMode="email" autoComplete="email" autoFocus required placeholder="you@example.com" aria-label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
        <div style={{ position: 'relative' }}>
          <input
            className="input"
            type={show ? 'text' : 'password'}
            autoComplete={creating ? 'new-password' : 'current-password'}
            required
            minLength={creating ? MIN_PASSWORD : undefined}
            placeholder={creating ? `Password (${MIN_PASSWORD}+ characters)` : 'Password'}
            aria-label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ paddingRight: 64 }}
          />
          <button type="button" className="link small" onClick={() => setShow(!show)} style={{ position: 'absolute', right: 12, top: 14 }} aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? 'Hide' : 'Show'}
          </button>
        </div>
        <button className="btn primary" type="submit" disabled={busy || !email.includes('@') || password.length < (creating ? MIN_PASSWORD : 1)}>
          {busy ? 'One moment…' : creating ? 'Create account' : 'Sign in'}
        </button>
      </form>
      {error && (
        <p className="note" role="alert">
          {error}
        </p>
      )}
      <button
        className="btn quiet"
        type="button"
        onClick={() => {
          setMode(creating ? 'signin' : 'create');
          setError(null);
          setNotice(null);
        }}
      >
        {creating ? 'I already have an account' : 'Create an account'}
      </button>
    </Sheet>
  );
}

/** Set a new password while signed in. */
function ChangePassword({ onClose }: { onClose: () => void }) {
  const cloud = useCloud();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  return (
    <Sheet title="Change password" onClose={onClose}>
      <div>
        <span className="eyebrow">Account</span>
        <h2 style={{ marginTop: 6 }}>Change password</h2>
      </div>
      {done ? (
        <>
          <p className="note" role="status">
            Password changed.
          </p>
          <button className="btn primary" onClick={onClose}>
            Done
          </button>
        </>
      ) : (
        <form
          style={{ display: 'grid', gap: 12 }}
          onSubmit={(e) => {
            e.preventDefault();
            setBusy(true);
            setError(null);
            cloud
              .changePassword(password)
              .then(() => setDone(true))
              .catch((err: unknown) => setError(friendlyError(err)))
              .finally(() => setBusy(false));
          }}
        >
          <input className="input" type="password" autoComplete="new-password" autoFocus required minLength={MIN_PASSWORD} placeholder={`New password (${MIN_PASSWORD}+ characters)`} aria-label="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn primary" type="submit" disabled={busy || password.length < MIN_PASSWORD}>
            {busy ? 'Saving…' : 'Save new password'}
          </button>
          {error && (
            <p className="note" role="alert">
              {error}
            </p>
          )}
          <button className="btn quiet" type="button" onClick={onClose}>
            Cancel
          </button>
        </form>
      )}
    </Sheet>
  );
}

/** Shown when this device and the cloud both changed. The user must pick one. */
export function ConflictSheet() {
  const cloud = useCloud();
  const { state } = useStore();
  if (!cloud.conflict) return null;
  const mine = summarize(state);
  const theirs = summarize(cloud.conflict.data);
  const card = (title: string, s: ReturnType<typeof summarize>) => (
    <div className="conflict-card">
      <span className="eyebrow">{title}</span>
      <div className="big-quote" style={{ marginTop: 6 }}>
        {s.workouts} workout{s.workouts === 1 ? '' : 's'}
      </div>
      <p className="muted small">
        {s.lastWorkout ? `Latest ${formatShort(s.lastWorkout)}. ` : 'None logged yet. '}
        Changed {s.updatedAt ? formatShort(toDateStr(new Date(s.updatedAt))) : 'never'}.
      </p>
    </div>
  );
  return (
    <Sheet title="Which copy should we keep?" onClose={() => undefined}>
      <div>
        <span className="eyebrow">Two copies of your data</span>
        <h2 style={{ marginTop: 6 }}>Which one do you want to keep?</h2>
        <p className="muted small" style={{ marginTop: 8 }}>
          This device and your cloud backup both have changes the other doesn&apos;t. Pick one; the other is replaced.
        </p>
      </div>
      <div className="conflict-grid">
        {card('This device', mine)}
        {card('Cloud backup', theirs)}
      </div>
      <div className="btn-row">
        <button className="btn primary" onClick={() => void cloud.resolve('device')}>
          Keep this device&apos;s data
        </button>
        <button className="btn" onClick={() => void cloud.resolve('cloud')}>
          Use the cloud backup
        </button>
      </div>
    </Sheet>
  );
}
