// Supabase Edge Function: the workout calendar feed that Google Calendar (or Apple, Outlook) subscribes to.
// GET /functions/v1/calendar?token=SECRET returns an .ics file. Calendar apps can't sign in, so the long random
// token in the link is the only credential: anyone with the link can read the workouts, nothing else.
// The app keeps the events current (see src/calendar); this only reads them. Deploy with:
//   npx supabase functions deploy calendar
import { createClient } from 'npm:@supabase/supabase-js@2';
import { buildIcs, type FeedEvent } from '../_shared/ical.ts';

const text = (body: string, status: number) => new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

Deno.serve(async (req) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return text('Use GET.', 405);
  const token = new URL(req.url).searchParams.get('token') ?? '';
  // Tokens are 32 URL-safe characters; anything else can't match, so don't touch the database for it.
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) return text('Calendar not found.', 404);

  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return text('The function is missing its Supabase settings.', 500);
  const admin = createClient(url, key);

  const { data, error } = await admin.from('calendar_feeds').select('events').eq('token', token).maybeSingle();
  if (error) {
    console.error('calendar read failed', error.message);
    return text(`Could not read the calendar: ${error.message}. Did you run calendar.sql?`, 500);
  }
  // A link that was turned off (or never existed) is simply gone.
  if (!data) return text('Calendar not found.', 404);

  const body = buildIcs((data.events ?? []) as FeedEvent[], { name: 'Workouts', now: new Date() });
  return new Response(req.method === 'HEAD' ? null : body, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="workouts.ics"',
      'Cache-Control': 'private, max-age=300',
    },
  });
});
