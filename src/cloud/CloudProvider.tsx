import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useStore } from '../store';
import { changePassword, cloudConfigured, getClient, signIn, signOutCloud, signUp, supabaseApi } from './client';
import { resolveConflict, syncOnce, type CloudApi, type CloudRow, type SyncMeta, type SyncResult } from './sync';

export type CloudStatus = 'unconfigured' | 'loading' | 'signed-out' | 'signed-in';
export type SyncState = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

interface Cloud {
  status: CloudStatus;
  email: string | null;
  userId: string | null;
  sync: SyncState;
  lastSynced: number | null;
  error: string | null;
  /** Set when this device and the cloud both changed; the user picks which to keep. */
  conflict: CloudRow | null;
  signIn: (email: string, password: string) => Promise<void>;
  /** Resolves 'confirm' when the account needs its email confirmed before signing in. */
  signUp: (email: string, password: string) => Promise<'signed-in' | 'confirm'>;
  changePassword: (password: string) => Promise<void>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
  resolve: (choice: 'device' | 'cloud') => Promise<void>;
}

const Ctx = createContext<Cloud | null>(null);
const META_KEY = 'home-strength-planner:cloud';
const PUSH_DELAY_MS = 1500;

function readMeta(): SyncMeta | null {
  try {
    const raw = localStorage.getItem(META_KEY);
    return raw ? (JSON.parse(raw) as SyncMeta) : null;
  } catch {
    return null;
  }
}
function writeMeta(meta: SyncMeta | null) {
  try {
    if (meta) localStorage.setItem(META_KEY, JSON.stringify(meta));
    else localStorage.removeItem(META_KEY);
  } catch {
    // Storage blocked: the next sync will simply treat this as a first link.
  }
}

export function CloudProvider({ children }: { children: ReactNode }) {
  const { state, adopt } = useStore();
  const [status, setStatus] = useState<CloudStatus>(cloudConfigured ? 'loading' : 'unconfigured');
  const [user, setUser] = useState<{ id: string; email: string | null } | null>(null);
  const [sync, setSync] = useState<SyncState>('idle');
  const [lastSynced, setLastSynced] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<CloudRow | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const apiRef = useRef<CloudApi | null>(null);
  const busy = useRef(false);
  const again = useRef(false);

  // Restore the session and follow sign-in / sign-out.
  useEffect(() => {
    if (!cloudConfigured) return;
    let off: (() => void) | undefined;
    let cancelled = false;
    void (async () => {
      try {
        const supabase = await getClient();
        const apply = (u: { id: string; email?: string | null } | null) => {
          if (cancelled) return;
          if (u) {
            apiRef.current = supabaseApi(supabase, u.id);
            setUser({ id: u.id, email: u.email ?? null });
            setStatus('signed-in');
          } else {
            apiRef.current = null;
            setUser(null);
            setStatus('signed-out');
          }
        };
        const { data } = await supabase.auth.getSession();
        apply(data.session?.user ?? null);
        const sub = supabase.auth.onAuthStateChange((_event, session) => apply(session?.user ?? null));
        off = () => sub.data.subscription.unsubscribe();
      } catch {
        if (!cancelled) setStatus('signed-out');
      }
    })();
    return () => {
      cancelled = true;
      off?.();
    };
  }, []);

  const applyResult = useCallback(
    (result: SyncResult) => {
      if (result.kind === 'conflict') {
        setConflict(result.row);
        setSync('idle');
        return;
      }
      writeMeta(result.meta);
      setConflict(null);
      if (result.kind === 'pulled') adopt(result.row.data);
      setSync('synced');
      setLastSynced(Date.now());
    },
    [adopt],
  );

  const run = useCallback(async () => {
    const api = apiRef.current;
    if (!api || !user) return;
    if (busy.current) {
      again.current = true;
      return;
    }
    busy.current = true;
    setSync('syncing');
    setError(null);
    try {
      applyResult(await syncOnce(api, stateRef.current, readMeta(), user.id));
    } catch (e) {
      setSync(navigator.onLine ? 'error' : 'offline');
      setError(e instanceof Error ? e.message : 'Could not reach the cloud.');
    } finally {
      busy.current = false;
      if (again.current) {
        again.current = false;
        void run();
      }
    }
  }, [applyResult, user]);

  // First sync after signing in or opening the app.
  useEffect(() => {
    if (status === 'signed-in') void run();
  }, [status, run]);

  // Back up shortly after each change, unless a conflict is waiting on the user.
  useEffect(() => {
    if (status !== 'signed-in' || conflict || state.updatedAt === 0) return;
    const id = window.setTimeout(() => void run(), PUSH_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [state.updatedAt, status, conflict, run]);

  // Catch up when the app comes back to the foreground or the network returns.
  useEffect(() => {
    if (status !== 'signed-in') return;
    const wake = () => {
      if (document.visibilityState === 'visible') void run();
    };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    return () => {
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', wake);
    };
  }, [status, run]);

  const resolve = useCallback(
    async (choice: 'device' | 'cloud') => {
      const api = apiRef.current;
      if (!api || !user || !conflict) return;
      setSync('syncing');
      try {
        applyResult(await resolveConflict(api, stateRef.current, conflict, choice, user.id));
      } catch (e) {
        setSync(navigator.onLine ? 'error' : 'offline');
        setError(e instanceof Error ? e.message : 'Could not reach the cloud.');
      }
    },
    [applyResult, conflict, user],
  );

  const signOut = useCallback(async () => {
    await signOutCloud();
    writeMeta(null); // this device's data stays; it just stops being linked
    setConflict(null);
    setSync('idle');
    setLastSynced(null);
  }, []);

  const value = useMemo<Cloud>(
    () => ({ status, email: user?.email ?? null, userId: user?.id ?? null, sync, lastSynced, error, conflict, signIn, signUp, changePassword, signOut, syncNow: run, resolve }),
    [status, user, sync, lastSynced, error, conflict, signOut, run, resolve],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCloud(): Cloud {
  const v = useContext(Ctx);
  if (!v) throw new Error('CloudProvider missing');
  return v;
}
