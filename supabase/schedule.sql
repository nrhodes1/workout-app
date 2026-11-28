-- Home Strength Planner: run the reminder function every 15 minutes.
-- Paste into Supabase > SQL Editor > New query, fill in the two values marked CHANGE ME, and Run.
-- This does the same thing as Integrations > Cron in the dashboard, without depending on where that page is.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- Remove an earlier version of the job, if there is one, so running this twice is safe.
do $$
begin
  perform cron.unschedule('notify-reminders');
exception when others then
  null; -- nothing to remove
end $$;

select cron.schedule(
  'notify-reminders',
  '*/15 * * * *',
  $job$
    select net.http_post(
      -- CHANGE ME: your project address, e.g. https://abcdxyz.supabase.co  (keep /functions/v1/notify on the end)
      url     := 'https://ktkcnqqmmchrkqrudvwv.supabase.co/functions/v1/notify',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        -- CHANGE ME: exactly the CRON_SECRET you set on the function
        'x-cron-secret', '0123456789abcd'
      ),
      body    := '{}'::jsonb
    );
  $job$
);

-- To check it is running:   select * from cron.job;
-- To see recent runs:       select * from cron.job_run_details order by start_time desc limit 10;
-- To see what the function replied: select status_code, content from net._http_response order by created desc limit 5;
-- To stop it:               select cron.unschedule('notify-reminders');
