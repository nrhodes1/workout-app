import type { AppState } from '../lib/types';

/**
 * Cloud backup rules. Kept free of React and of any particular backend so they can be tested.
 *
 * The state carries `updatedAt` (ms), bumped on every change the user makes. Each device remembers
 * `syncedAt`: the `updatedAt` both sides had at the last successful sync. From that:
 *   - only this device changed since -> push
 *   - only the cloud changed since   -> pull
 *   - both changed                   -> conflict (the user chooses)
 */

export interface CloudRow {
  data: AppState;
  updatedAt: number;
}

export interface CloudApi {
  fetchRow(): Promise<CloudRow | null>;
  upsertRow(row: CloudRow): Promise<void>;
}

export interface SyncMeta {
  userId: string;
  syncedAt: number;
}

export type SyncAction = 'push' | 'pull' | 'noop' | 'conflict';

export type SyncResult =
  | { kind: 'noop'; meta: SyncMeta }
  | { kind: 'pushed'; meta: SyncMeta }
  | { kind: 'pulled'; row: CloudRow; meta: SyncMeta }
  | { kind: 'conflict'; row: CloudRow };

/** Nothing has been changed on this device yet (a fresh install, or just signed in). */
export const isPristine = (s: AppState) => s.updatedAt === 0;

export function planSync(local: AppState, remote: CloudRow | null, meta: SyncMeta | null): SyncAction {
  if (!remote) return 'push';
  if (!meta) {
    // First time this device meets this account.
    if (remote.updatedAt === local.updatedAt) return 'noop';
    if (isPristine(local)) return 'pull';
    if (isPristine(remote.data)) return 'push';
    return 'conflict';
  }
  const localChanged = local.updatedAt > meta.syncedAt;
  const remoteChanged = remote.updatedAt > meta.syncedAt;
  if (localChanged && remoteChanged) return remote.updatedAt === local.updatedAt ? 'noop' : 'conflict';
  if (localChanged) return 'push';
  if (remoteChanged) return 'pull';
  return 'noop';
}

async function push(api: CloudApi, local: AppState, userId: string, stamp = Math.max(local.updatedAt, 1)): Promise<SyncResult> {
  await api.upsertRow({ data: { ...local, updatedAt: stamp }, updatedAt: stamp });
  return { kind: 'pushed', meta: { userId, syncedAt: stamp } };
}

/** One round of syncing. Throws if the backend cannot be reached; the caller shows that as offline. */
export async function syncOnce(api: CloudApi, local: AppState, meta: SyncMeta | null, userId: string): Promise<SyncResult> {
  const remote = await api.fetchRow();
  const action = planSync(local, remote, meta && meta.userId === userId ? meta : null);
  switch (action) {
    case 'push':
      return push(api, local, userId);
    case 'pull':
      return { kind: 'pulled', row: remote!, meta: { userId, syncedAt: remote!.updatedAt } };
    case 'conflict':
      return { kind: 'conflict', row: remote! };
    default:
      return { kind: 'noop', meta: { userId, syncedAt: Math.max(local.updatedAt, meta?.syncedAt ?? 0) } };
  }
}

/** The user's answer to a conflict: keep this device's data (overwriting the cloud) or take the cloud's. */
export async function resolveConflict(
  api: CloudApi,
  local: AppState,
  remote: CloudRow,
  choice: 'device' | 'cloud',
  userId: string,
): Promise<SyncResult> {
  if (choice === 'cloud') return { kind: 'pulled', row: remote, meta: { userId, syncedAt: remote.updatedAt } };
  // Stamp above the cloud's copy so every other device sees this as the newer one.
  return push(api, local, userId, Math.max(local.updatedAt, remote.updatedAt) + 1);
}

/** A short description of a state for the conflict screen. */
export function describe(s: AppState): { workouts: number; lastWorkout: string | null; updatedAt: number } {
  const done = Object.values(s.sessions).filter((x) => x.completedAt);
  const last = done.map((x) => x.date).sort().pop() ?? null;
  return { workouts: done.length, lastWorkout: last, updatedAt: s.updatedAt };
}
