import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { todayStr } from './lib/dates';
import { reconcile } from './lib/planner';
import { loadState, saveState } from './lib/state';
import type { AppState } from './lib/types';

interface Store {
  state: AppState;
  today: string;
  update: (fn: (s: AppState) => AppState) => void;
  replace: (s: AppState) => void;
  /** Takes in state that came from the cloud: no timestamp bump, so it is not mistaken for a local edit. */
  adopt: (s: AppState) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [today, setToday] = useState(todayStr);
  const [state, setState] = useState<AppState>(() => {
    const t = todayStr();
    return reconcile(loadState(t), t);
  });

  // Roll the date forward when the app is left open overnight or resumed.
  useEffect(() => {
    const tick = () => setToday((prev) => (todayStr() !== prev ? todayStr() : prev));
    const id = window.setInterval(tick, 30_000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, []);

  useEffect(() => {
    setState((s) => reconcile(s, today));
  }, [today]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  // Every change the user makes stamps the state, so cloud sync can tell which side is newer.
  const update = useCallback(
    (fn: (s: AppState) => AppState) =>
      setState((s) => {
        const next = fn(s);
        return next === s ? s : { ...next, updatedAt: Date.now() };
      }),
    [],
  );
  const replace = useCallback((s: AppState) => setState({ ...reconcile(s, todayStr()), updatedAt: Date.now() }), []);
  const adopt = useCallback((s: AppState) => setState(reconcile(s, todayStr())), []);
  const value = useMemo(() => ({ state, today, update, replace, adopt }), [state, today, update, replace, adopt]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('StoreProvider missing');
  return v;
}
