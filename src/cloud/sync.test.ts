import { describe, expect, it } from 'vitest';
import { defaultState } from '../lib/state';
import type { AppState } from '../lib/types';
import { describe as summarize, planSync, resolveConflict, syncOnce, type CloudApi, type CloudRow, type SyncMeta } from './sync';

const USER = 'user-1';
const day = '2026-10-12';

/** An in-memory stand-in for the database row. */
function fakeApi(initial: CloudRow | null = null) {
  const db = { row: initial, fetches: 0, upserts: 0, down: false };
  const api: CloudApi = {
    async fetchRow() {
      db.fetches++;
      if (db.down) throw new Error('offline');
      return db.row;
    },
    async upsertRow(row) {
      db.upserts++;
      if (db.down) throw new Error('offline');
      db.row = row;
    },
  };
  return { api, db };
}

const edited = (at: number, extra: Partial<AppState> = {}): AppState => ({ ...defaultState(day), updatedAt: at, ...extra });
const withProfile = (at: number, name: string): AppState => edited(at, { profile: { firstName: name } });
const row = (s: AppState): CloudRow => ({ data: s, updatedAt: s.updatedAt });
const linked = (syncedAt: number): SyncMeta => ({ userId: USER, syncedAt });

describe('planSync', () => {
  it('pushes when the cloud has nothing yet', () => {
    expect(planSync(edited(5), null, null)).toBe('push');
    expect(planSync(defaultState(day), null, null)).toBe('push');
  });

  it('first link: a fresh device just takes the cloud copy', () => {
    expect(planSync(defaultState(day), row(edited(50)), null)).toBe('pull');
  });

  it('first link: an empty cloud copy is replaced by this device\'s data', () => {
    expect(planSync(edited(50), row(defaultState(day)), null)).toBe('push');
  });

  it('first link: data on both sides is a conflict', () => {
    expect(planSync(edited(50), row(edited(70)), null)).toBe('conflict');
  });

  it('first link: identical copies need nothing', () => {
    expect(planSync(edited(50), row(edited(50)), null)).toBe('noop');
  });

  it('linked: pushes when only this device changed', () => {
    expect(planSync(edited(90), row(edited(50)), linked(50))).toBe('push');
  });

  it('linked: pulls when only the cloud changed', () => {
    expect(planSync(edited(50), row(edited(90)), linked(50))).toBe('pull');
  });

  it('linked: asks when both changed', () => {
    expect(planSync(edited(80), row(edited(90)), linked(50))).toBe('conflict');
  });

  it('linked: does nothing when neither changed', () => {
    expect(planSync(edited(50), row(edited(50)), linked(50))).toBe('noop');
  });
});

describe('syncOnce', () => {
  it('creates the cloud copy on a brand new account', async () => {
    const { api, db } = fakeApi();
    const r = await syncOnce(api, edited(40), null, USER);
    expect(r.kind).toBe('pushed');
    expect(db.row?.updatedAt).toBe(40);
    expect(r.kind === 'pushed' && r.meta).toEqual({ userId: USER, syncedAt: 40 });
  });

  it('restores everything onto a new phone', async () => {
    const cloud = withProfile(100, 'Nicky');
    const { api } = fakeApi(row(cloud));
    const r = await syncOnce(api, defaultState(day), null, USER);
    expect(r.kind).toBe('pulled');
    expect(r.kind === 'pulled' && r.row.data.profile?.firstName).toBe('Nicky');
    expect(r.kind === 'pulled' && r.meta.syncedAt).toBe(100);
  });

  it('a later edit on this device is pushed and becomes the new baseline', async () => {
    const { api, db } = fakeApi(row(edited(100)));
    const r = await syncOnce(api, edited(150), linked(100), USER);
    expect(r.kind).toBe('pushed');
    expect(db.row?.updatedAt).toBe(150);
    expect(r.kind === 'pushed' && r.meta.syncedAt).toBe(150);
  });

  it('does not overwrite a newer edit made on another device', async () => {
    // Phone and tablet both edited after the last sync at 100.
    const { api, db } = fakeApi(row(edited(130)));
    const r = await syncOnce(api, edited(150), linked(100), USER);
    expect(r.kind).toBe('conflict');
    expect(db.upserts).toBe(0);
  });

  it('ignores a link left over from another account', async () => {
    const { api } = fakeApi(row(edited(200)));
    const r = await syncOnce(api, edited(150), { userId: 'someone-else', syncedAt: 150 }, USER);
    expect(r.kind).toBe('conflict'); // treated as a first link with data on both sides
  });

  it('reports a failure instead of pretending to have synced', async () => {
    const { api, db } = fakeApi(row(edited(100)));
    db.down = true;
    await expect(syncOnce(api, edited(150), linked(100), USER)).rejects.toThrow('offline');
  });

  it('is a no-op when nothing changed and keeps the baseline', async () => {
    const { api, db } = fakeApi(row(edited(100)));
    const r = await syncOnce(api, edited(100), linked(100), USER);
    expect(r.kind).toBe('noop');
    expect(db.upserts).toBe(0);
  });
});

describe('resolveConflict', () => {
  it('keeping this device overwrites the cloud and outranks it everywhere', async () => {
    const mine = edited(80, { profile: { firstName: 'Phone' } });
    const theirs = withProfile(90, 'Tablet');
    const { api, db } = fakeApi(row(theirs));
    const r = await resolveConflict(api, mine, row(theirs), 'device', USER);
    expect(r.kind).toBe('pushed');
    expect(db.row?.data.profile?.firstName).toBe('Phone');
    expect(db.row!.updatedAt).toBeGreaterThan(90);
    expect(r.kind === 'pushed' && r.meta.syncedAt).toBe(db.row!.updatedAt);
  });

  it('taking the cloud copy replaces this device and leaves the cloud alone', async () => {
    const theirs = withProfile(90, 'Tablet');
    const { api, db } = fakeApi(row(theirs));
    const r = await resolveConflict(api, edited(80), row(theirs), 'cloud', USER);
    expect(r.kind).toBe('pulled');
    expect(db.upserts).toBe(0);
    expect(r.kind === 'pulled' && r.meta.syncedAt).toBe(90);
  });

  it('after resolving, the next sync is quiet', async () => {
    const theirs = withProfile(90, 'Tablet');
    const { api, db } = fakeApi(row(theirs));
    const resolved = await resolveConflict(api, edited(80), row(theirs), 'device', USER);
    const meta = resolved.kind === 'pushed' ? resolved.meta : null;
    const local = { ...edited(80), updatedAt: db.row!.updatedAt };
    expect((await syncOnce(api, local, meta, USER)).kind).toBe('noop');
  });
});

describe('summary for the conflict screen', () => {
  it('counts completed workouts and finds the latest', () => {
    const base = edited(10);
    const done = (date: string) => ({ date, type: 'Push' as const, startedAt: 1, completedAt: 2, planned: [], sets: [], skipped: [], cursor: 0 });
    const s = { ...base, sessions: { a: done('2026-10-10'), b: done('2026-10-12'), c: { ...done('2026-10-13'), completedAt: undefined } } };
    expect(summarize(s)).toMatchObject({ workouts: 2, lastWorkout: '2026-10-12' });
  });
});
