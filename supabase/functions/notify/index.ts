// Supabase Edge Function: sends workout reminders. Two callers:
//   1. A schedule every 15 minutes (header x-cron-secret) -> looks at everyone's reminders and sends what is due.
//   2. The app's "Send a test" button (the signed-in user's token) -> sends one test push to that user's devices.
//
// Secrets it needs (npx supabase secrets set ...): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.
// verify_jwt is off in supabase/config.toml; this function checks its own credentials below.
//
// Every failure answers with JSON { error: "..." } saying what is wrong, so the app can show it.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';
import { dueReminders, type ReminderRow } from '../_shared/reminders.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

interface Sub {
  endpoint: string;
  p256dh: string;
  auth: string;
}
interface SendResult {
  ok: boolean;
  status?: number;
  message?: string;
}

/** Names of settings that are missing or malformed. Never includes their values. */
function configProblems(needCron: boolean): string[] {
  const problems: string[] = [];
  if (!Deno.env.get('VAPID_PUBLIC_KEY')) problems.push('VAPID_PUBLIC_KEY is not set');
  if (!Deno.env.get('VAPID_PRIVATE_KEY')) problems.push('VAPID_PRIVATE_KEY is not set');
  const subject = Deno.env.get('VAPID_SUBJECT');
  if (!subject) problems.push('VAPID_SUBJECT is not set');
  else if (!/^(mailto:|https:\/\/)/.test(subject)) problems.push('VAPID_SUBJECT must start with mailto: (for example mailto:you@example.com)');
  if (needCron && !Deno.env.get('CRON_SECRET')) problems.push('CRON_SECRET is not set');
  return problems;
}

let configured = false;
/** Returns a message if the push keys cannot be used, otherwise null. */
function configure(): string | null {
  if (configured) return null;
  try {
    webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT')!, Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!);
    configured = true;
    return null;
  } catch (e) {
    return `The push keys were rejected: ${(e as Error).message}. Check VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY are the two halves of one pair from npm run vapid.`;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    return await handle(req);
  } catch (e) {
    console.error('notify failed', e);
    return json({ error: `The function crashed: ${(e as Error).message}` }, 500);
  }
});

async function handle(req: Request): Promise<Response> {
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const body = await req.json().catch(() => ({}));

  /** Sends one push. A device that no longer exists (uninstalled, permission revoked) is forgotten. */
  const send = async (sub: Sub, payload: { title: string; body: string; tag: string }): Promise<SendResult> => {
    try {
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(payload));
      return { ok: true };
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) await admin.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
      console.error('push failed', status, (e as Error).message);
      return { ok: false, status, message: (e as Error).message };
    }
  };

  // --- 1. Test push for the signed-in user ---
  if (body?.test) {
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'You are not signed in (no token was sent). Sign in again and retry.' }, 401);
    const { data, error: authError } = await admin.auth.getUser(token);
    if (!data?.user) return json({ error: `Your sign-in was not accepted (${authError?.message ?? 'no user'}). Sign out and in again.` }, 401);

    const problems = configProblems(false);
    if (problems.length) return json({ error: `The function is missing settings: ${problems.join('; ')}.` }, 500);
    const keyProblem = configure();
    if (keyProblem) return json({ error: keyProblem }, 500);

    const { data: subs, error: subsError } = await admin.from('push_subscriptions').select('endpoint, p256dh, auth').eq('user_id', data.user.id);
    if (subsError) return json({ error: `Could not read your devices: ${subsError.message}. Did you run notifications.sql?` }, 500);
    if (!subs?.length) return json({ sent: 0, devices: 0, failed: [] });

    let sent = 0;
    const failed: { status?: number; message?: string }[] = [];
    for (const sub of subs as Sub[]) {
      const result = await send(sub, { title: 'Reminders are on', body: 'This is what a workout reminder looks like.', tag: 'test' });
      if (result.ok) sent++;
      else failed.push({ status: result.status, message: result.message });
    }
    return json({ sent, devices: subs.length, failed });
  }

  // --- 2. Scheduled run ---
  const secret = Deno.env.get('CRON_SECRET');
  if (!secret) return json({ error: 'CRON_SECRET is not set on the function.' }, 500);
  if (req.headers.get('x-cron-secret') !== secret) return json({ error: 'Unauthorized: the x-cron-secret header is missing or does not match.' }, 401);

  const problems = configProblems(true);
  if (problems.length) return json({ error: `The function is missing settings: ${problems.join('; ')}.` }, 500);
  const keyProblem = configure();
  if (keyProblem) return json({ error: keyProblem }, 500);

  const { data: rows, error } = await admin.from('reminders').select('*');
  if (error) return json({ error: `Could not read reminders: ${error.message}. Did you run notifications.sql?` }, 500);

  const now = new Date();
  let checked = 0;
  let sent = 0;
  for (const row of (rows ?? []) as (ReminderRow & { user_id: string })[]) {
    checked++;
    const due = dueReminders(row, now);
    if (due.length === 0) continue;

    const { data: subs } = await admin.from('push_subscriptions').select('endpoint, p256dh, auth').eq('user_id', row.user_id);
    if (!subs?.length) continue;

    for (const reminder of due) {
      let delivered = 0;
      for (const sub of subs as Sub[]) {
        const result = await send(sub, { title: reminder.title, body: reminder.body, tag: `${reminder.kind}-${reminder.forDate}` });
        if (result.ok) delivered++;
      }
      if (delivered > 0) {
        sent += delivered;
        // Remember it, so the next run does not send the same reminder again.
        await admin
          .from('reminders')
          .update(reminder.kind === 'evening' ? { last_evening_for: reminder.forDate } : { last_morning_for: reminder.forDate })
          .eq('user_id', row.user_id);
      }
    }
  }
  return json({ checked, sent });
}
