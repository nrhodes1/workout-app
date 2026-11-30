import type { SupabaseClient } from '@supabase/supabase-js';
import { normalizeProjectUrl } from './projectUrl';
import type { CloudApi, CloudRow } from './sync';

const PROJECT_URL = normalizeProjectUrl(import.meta.env.VITE_SUPABASE_URL as string | undefined);
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Cloud backup is optional: without these two build settings the app works on this device only. */
export const cloudConfigured = Boolean(PROJECT_URL && KEY);

let client: Promise<SupabaseClient> | null = null;

/** Loaded on demand, so a build without cloud settings never ships or runs the Supabase code. */
export function getClient(): Promise<SupabaseClient> {
  client ??= import('@supabase/supabase-js').then((m) =>
    m.createClient(PROJECT_URL!, KEY!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }),
  );
  return client;
}

export const MIN_PASSWORD = 8;

/** Creates an account. Resolves 'signed-in' when Supabase starts a session right away, 'confirm' when it wants the email confirmed first. */
export async function signUp(email: string, password: string): Promise<'signed-in' | 'confirm'> {
  const { data, error } = await (await getClient()).auth.signUp({ email, password });
  if (error) throw error;
  // With "Confirm email" off there is a session straight away; with it on there is not.
  return data.session ? 'signed-in' : 'confirm';
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await (await getClient()).auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function changePassword(password: string): Promise<void> {
  const { error } = await (await getClient()).auth.updateUser({ password });
  if (error) throw error;
}

export async function signOutCloud(): Promise<void> {
  const { error } = await (await getClient()).auth.signOut();
  if (error) throw error;
}

/** One row per user in the `profiles` table; row-level security limits it to the owner. */
export function supabaseApi(supabase: SupabaseClient, userId: string): CloudApi {
  return {
    async fetchRow(): Promise<CloudRow | null> {
      const { data, error } = await supabase.from('profiles').select('data, updated_at_ms').eq('user_id', userId).maybeSingle();
      if (error) throw error;
      return data ? { data: data.data, updatedAt: Number(data.updated_at_ms) } : null;
    },
    async upsertRow(row: CloudRow): Promise<void> {
      const { error } = await supabase.from('profiles').upsert({
        user_id: userId,
        first_name: row.data.profile?.firstName ?? null,
        data: row.data,
        updated_at_ms: row.updatedAt,
      });
      if (error) throw error;
    },
  };
}

// ---- Reminders ------------------------------------------------------------------------------------------

export interface ReminderUpload {
  evening_on: boolean;
  evening_time: string;
  morning_on: boolean;
  morning_time: string;
  timezone: string;
  plan: { date: string; type: string; minutes?: number }[];
}

/** One row per device that should receive reminders. Keyed by the push endpoint. */
export async function saveSubscription(userId: string, sub: PushSubscriptionJSON): Promise<void> {
  const keys = sub.keys;
  if (!sub.endpoint || !keys?.p256dh || !keys.auth) throw new Error('The browser gave back an incomplete push subscription.');
  const { error } = await (await getClient()).from('push_subscriptions').upsert({
    user_id: userId,
    endpoint: sub.endpoint,
    p256dh: keys.p256dh,
    auth: keys.auth,
  });
  if (error) throw error;
}

export async function removeSubscription(endpoint: string): Promise<void> {
  const { error } = await (await getClient()).from('push_subscriptions').delete().eq('endpoint', endpoint);
  if (error) throw error;
}

/** The user's reminder times, time zone and upcoming workouts. The server reads this on a schedule. */
export async function saveReminders(userId: string, row: ReminderUpload): Promise<void> {
  const { error } = await (await getClient()).from('reminders').upsert({ user_id: userId, ...row, updated_at: new Date().toISOString() });
  if (error) throw error;
}

/** Asks the server to send a real push to this account's devices. Resolves with how many went out. */
export interface TestResult {
  sent: number;
  devices: number;
  /** Why a device could not be reached, from the push service (for example 403 when the keys do not match). */
  failed: { status?: number; message?: string }[];
}

/** The function explains its own failures in the reply body; the library only says "non-2xx", so read the body. */
async function functionErrorText(error: unknown): Promise<string> {
  const res = (error as { context?: unknown }).context;
  if (res instanceof Response) {
    const raw = await res.text().catch(() => '');
    let detail = raw;
    try {
      const parsed = JSON.parse(raw) as { error?: string; message?: string };
      detail = parsed.error ?? parsed.message ?? raw;
    } catch {
      // not JSON; use the text as is
    }
    return `${detail || 'no details'} [HTTP ${res.status}]`;
  }
  return (error as Error).message;
}

export async function sendTestPush(): Promise<TestResult> {
  const { data, error } = await (await getClient()).functions.invoke('notify', { body: { test: true } });
  if (error) throw new Error(await functionErrorText(error));
  const reply = (data ?? {}) as Partial<TestResult>;
  return { sent: Number(reply.sent ?? 0), devices: Number(reply.devices ?? 0), failed: reply.failed ?? [] };
}

// ---- Calendar feed --------------------------------------------------------------------------------------

/** The feed's secret token, or null when the user hasn't turned the feed on. */
export async function getCalendarToken(userId: string): Promise<string | null> {
  const { data, error } = await (await getClient()).from('calendar_feeds').select('token').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data?.token ?? null;
}

/** Turns the feed on (or keeps it on) with this token and these events. */
export async function saveCalendarFeed(userId: string, token: string, events: unknown[]): Promise<void> {
  const { error } = await (await getClient())
    .from('calendar_feeds')
    .upsert({ user_id: userId, token, events, updated_at: new Date().toISOString() });
  if (error) throw error;
}

/** Turns the feed off: the old link stops working. */
export async function deleteCalendarFeed(userId: string): Promise<void> {
  const { error } = await (await getClient()).from('calendar_feeds').delete().eq('user_id', userId);
  if (error) throw error;
}

/** The https address of the feed; calendar apps take it as webcal:// to subscribe. */
export function calendarFeedUrl(token: string): string {
  return `${PROJECT_URL}/functions/v1/calendar?token=${token}`;
}
