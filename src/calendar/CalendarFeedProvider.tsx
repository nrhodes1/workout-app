import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { calendarFeedUrl, cloudConfigured, deleteCalendarFeed, getCalendarToken, saveCalendarFeed } from '../cloud/client';
import { useCloud } from '../cloud/CloudProvider';
import { friendlyError } from '../cloud/errors';
import { useStore } from '../store';
import { feedEvents } from './feed';

interface CalendarFeed {
  /** 'needs-account' until signed in; 'unconfigured' in a build without cloud settings. */
  availability: 'unconfigured' | 'needs-account' | 'loading' | 'ready';
  /** The https feed address while the feed is on, else null. */
  url: string | null;
  busy: boolean;
  error: string | null;
  turnOn: () => Promise<string | null>;
  turnOff: () => Promise<void>;
  /** A new secret link; the old one stops working, so existing subscriptions must be added again. */
  resetLink: () => Promise<void>;
}

const Ctx = createContext<CalendarFeed | null>(null);
const UPLOAD_DELAY_MS = 3000;

/** 32 URL-safe random characters: the only credential a calendar app has, so it must not be guessable. */
function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Keeps the server's copy of the workout calendar current while the feed is on, so a subscribed calendar
 * (Google, Apple, Outlook) shows the latest plan the next time it checks.
 */
export function CalendarFeedProvider({ children }: { children: ReactNode }) {
  const { state, today } = useStore();
  const cloud = useCloud();
  const userId = cloud.userId;
  const [token, setToken] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastUploaded = useRef('');

  const availability: CalendarFeed['availability'] = !cloudConfigured
    ? 'unconfigured'
    : cloud.status !== 'signed-in' || !userId
      ? 'needs-account'
      : loaded
        ? 'ready'
        : 'loading';

  // Is the feed on for this account?
  useEffect(() => {
    setToken(null);
    setLoaded(false);
    lastUploaded.current = '';
    if (!cloudConfigured || cloud.status !== 'signed-in' || !userId) return;
    let live = true;
    getCalendarToken(userId)
      .then((t) => live && setToken(t))
      .catch(() => undefined) // table missing or offline: the feed just reads as off
      .finally(() => live && setLoaded(true));
    return () => {
      live = false;
    };
  }, [cloud.status, userId]);

  const events = useMemo(() => feedEvents(state, today), [state, today]);
  const eventsKey = JSON.stringify(events);

  // While on, upload the events whenever they change (debounced, like the reminder plan).
  useEffect(() => {
    if (!token || !userId || eventsKey === lastUploaded.current) return;
    const id = window.setTimeout(() => {
      saveCalendarFeed(userId, token, events)
        .then(() => {
          lastUploaded.current = eventsKey;
        })
        .catch(() => undefined); // offline: tried again on the next change or visit
    }, UPLOAD_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [token, userId, eventsKey, events]);

  const turnOn = useCallback(async () => {
    if (!userId) return null;
    setBusy(true);
    setError(null);
    try {
      const t = token ?? newToken();
      await saveCalendarFeed(userId, t, events);
      lastUploaded.current = eventsKey;
      setToken(t);
      return calendarFeedUrl(t);
    } catch (e) {
      setError(friendlyError(e));
      return null;
    } finally {
      setBusy(false);
    }
  }, [userId, token, events, eventsKey]);

  const turnOff = useCallback(async () => {
    if (!userId) return;
    setBusy(true);
    setError(null);
    try {
      await deleteCalendarFeed(userId);
      setToken(null);
      lastUploaded.current = '';
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }, [userId]);

  const resetLink = useCallback(async () => {
    if (!userId) return;
    setBusy(true);
    setError(null);
    try {
      const t = newToken();
      await saveCalendarFeed(userId, t, events);
      lastUploaded.current = eventsKey;
      setToken(t);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }, [userId, events, eventsKey]);

  const value = useMemo(
    () => ({ availability, url: token ? calendarFeedUrl(token) : null, busy, error, turnOn, turnOff, resetLink }),
    [availability, token, busy, error, turnOn, turnOff, resetLink],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCalendarFeed(): CalendarFeed {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCalendarFeed outside CalendarFeedProvider');
  return v;
}

/** Google Calendar's "add by URL" page, pre-filled with the feed. */
export function googleSubscribeUrl(feedUrl: string): string {
  return `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(feedUrl.replace(/^https:/, 'webcal:'))}`;
}
