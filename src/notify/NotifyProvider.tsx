import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cloudConfigured, removeSubscription, saveReminders, saveSubscription, sendTestPush } from '../cloud/client';
import { useCloud } from '../cloud/CloudProvider';
import { friendlyError } from '../cloud/errors';
import { useStore } from '../store';
import { upcomingPlan } from './plan';
import {
  VAPID_PUBLIC_KEY,
  getSubscription,
  isIos,
  isStandalone,
  pushSupported,
  subscribeToPush,
  unsubscribeFromPush,
  type Availability,
} from './push';

interface Notify {
  availability: Availability;
  /** This device is set up to receive reminders. */
  subscribed: boolean;
  /** The user said no in the system prompt or in iOS Settings. */
  blocked: boolean;
  busy: boolean;
  error: string | null;
  notice: string | null;
  enable: () => Promise<void>;
  disable: () => Promise<void>;
  sendTest: () => Promise<void>;
}

const Ctx = createContext<Notify | null>(null);
const UPLOAD_DELAY_MS = 2500;

export function NotifyProvider({ children }: { children: ReactNode }) {
  const { state, today } = useStore();
  const cloud = useCloud();
  const [subscribed, setSubscribed] = useState(false);
  const [blocked, setBlocked] = useState(() => 'Notification' in window && Notification.permission === 'denied');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const lastUploaded = useRef('');

  const supported = pushSupported();
  const availability: Availability = !supported
    ? isIos() && !isStandalone()
      ? 'needs-install'
      : 'unsupported'
    : !VAPID_PUBLIC_KEY || !cloudConfigured
      ? 'not-configured'
      : cloud.status !== 'signed-in'
        ? 'needs-account'
        : 'ready';
  const userId = cloud.userId;

  // Is this device already subscribed? (Survives reloads; the browser remembers.)
  useEffect(() => {
    if (!supported) return;
    let live = true;
    void getSubscription().then((sub) => live && setSubscribed(!!sub && Notification.permission === 'granted'));
    return () => {
      live = false;
    };
  }, [supported]);

  // Signing out ends reminders on this device. (The server forgets the old address the next time it fails to reach it.)
  useEffect(() => {
    if (cloud.status !== 'signed-out' || !subscribed) return;
    void unsubscribeFromPush()
      .catch(() => undefined)
      .then(() => setSubscribed(false));
  }, [cloud.status, subscribed]);

  // Make sure the server knows this device belongs to whoever is signed in now.
  useEffect(() => {
    if (availability !== 'ready' || !subscribed || !userId) return;
    void getSubscription()
      .then((sub) => (sub ? saveSubscription(userId, sub.toJSON()) : undefined))
      .catch(() => undefined);
  }, [availability, subscribed, userId]);

  // Keep the server's copy of the reminder times and upcoming workouts current.
  const upload = useMemo(() => {
    const r = state.reminders;
    return {
      evening_on: r.evening.on,
      evening_time: r.evening.time,
      morning_on: r.morning.on,
      morning_time: r.morning.time,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      plan: upcomingPlan(state, today),
    };
  }, [state, today]);
  const uploadKey = JSON.stringify(upload);

  useEffect(() => {
    if (availability !== 'ready' || !subscribed || !userId || uploadKey === lastUploaded.current) return;
    const id = window.setTimeout(() => {
      saveReminders(userId, upload)
        .then(() => {
          lastUploaded.current = uploadKey;
        })
        .catch(() => undefined); // offline: tried again on the next change or visit
    }, UPLOAD_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [availability, subscribed, userId, uploadKey, upload]);

  // Must be started directly from a tap: iOS only shows the permission prompt for a user gesture.
  const enable = useCallback(async () => {
    if (availability !== 'ready' || !userId) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setBlocked(permission === 'denied');
        setError(permission === 'denied' ? 'Notifications are blocked for this app. Turn them on in iOS Settings, Notifications.' : 'Permission was not given.');
        return;
      }
      setBlocked(false);
      const sub = await subscribeToPush();
      await saveSubscription(userId, sub.toJSON());
      await saveReminders(userId, upload);
      lastUploaded.current = uploadKey;
      setSubscribed(true);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }, [availability, uploadKey, upload, userId]);

  const disable = useCallback(async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const endpoint = await unsubscribeFromPush();
      if (endpoint) await removeSubscription(endpoint).catch(() => undefined);
      setSubscribed(false);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }, []);

  const sendTest = useCallback(async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      // Make sure the server has this device before it tries to reach it.
      if (userId) {
        const sub = await getSubscription();
        if (sub) await saveSubscription(userId, sub.toJSON());
      }
      const result = await sendTestPush();
      if (result.sent > 0) setNotice('Test sent. It should arrive in a few seconds.');
      else if (result.devices === 0) setError('The server has no device on file for you yet. Turn reminders off and on again.');
      else {
        const why = result.failed.map((f) => [f.status, f.message].filter(Boolean).join(' ')).join('; ');
        setError(`The server could not reach this device (${why || 'unknown reason'}). A 401 or 403 usually means the push keys on the server and in this build are not the same pair.`);
      }
    } catch (e) {
      setError(`Couldn't send the test: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }, [userId]);

  const value = useMemo<Notify>(
    () => ({ availability, subscribed, blocked, busy, error, notice, enable, disable, sendTest }),
    [availability, subscribed, blocked, busy, error, notice, enable, disable, sendTest],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNotify(): Notify {
  const v = useContext(Ctx);
  if (!v) throw new Error('NotifyProvider missing');
  return v;
}
