# Cloud backup setup (Supabase, free)

The app works without any of this, storing everything in your browser. These steps add an account and a
cloud copy, so you can switch phones or clear your browser without losing anything. About 10 minutes, and
no email setup of any kind.

## 1. Create the project

1. Go to <https://supabase.com>, sign up (free, no card) and click **New project**.
2. Pick any name, a database password (you will not need it again), and the region closest to you.
3. Wait a minute while it sets up.

## 2. Create the table

1. In the project, open **SQL Editor** > **New query**.
2. Open [`supabase/schema.sql`](supabase/schema.sql) from this folder, paste the whole file in, and click **Run**.
   You should see "Success. No rows returned".

That creates one table, `profiles`, with row-level security so each account can only read and write its own row.

## 3. Turn off email confirmation

The app signs in with an email and a password. So that creating an account sends no email at all:

1. Open **Authentication** > **Sign In / Providers** (older dashboards: **Providers**) > **Email**.
2. Make sure Email is **enabled**, and turn **off** "Confirm email". Save.

(If you leave confirmation on, creating an account emails a link; the app tells you to confirm it and then sign in.
That works too, but the link opens in a browser rather than the app.)

## 4. Connect the app

1. Open **Project Settings**. Copy the **Project URL** from **Data API**, and the **Publishable key** (starts with `sb_publishable_`) from **API Keys**.
   The URL should be just `https://your-project-id.supabase.co`. If the page shows it ending in `/rest/v1/`, drop that part (the app also trims it for you).
   Older dashboards call these "Project URL" and "anon public" under **API**; the legacy `anon` key works too.
2. In this folder copy `.env.example` to `.env.local` and paste them in:

   ```
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_...
   ```
3. Restart `npm run dev` (or rebuild with `npm run build`). The Set-up tab now shows **Sign in or create account**.

The publishable (anon) key is meant to be public; it is safe in the app because row-level security protects the data.
Never put the **Secret key** (`sb_secret_...`) or the legacy **service_role** key anywhere in this project.

## 5. Try it

1. Set-up tab > **Sign in or create account** > **Create an account**, enter an email and a password (8+ characters).
2. The first time, the app uploads your data. From then on it backs up a moment after every change.
3. On another browser or device, sign in with the same email and password: your workouts appear.

If this device and the cloud ever both have changes the other lacks, the app asks which copy to keep.

## 6. Optional: close the door behind you

With confirmation off, anyone who finds your site's address could create an account, and your free
project would store their data. Once you have made your own account, go to **Authentication** >
**Sign In / Providers** and turn **off** "Allow new users to sign up". You can still sign in on any device.
Turn it back on only when you want to add someone.

## 7. Optional: workout reminders

Reminders arrive as phone notifications the evening before and the morning of a workout, at times you choose,
even when the app is closed. On an iPhone this needs **iOS 16.4 or later** and the app **added to the Home Screen**
(Safari > Share > Add to Home Screen, then open it from the icon). It uses a small function on your Supabase project
that wakes up every 15 minutes, so a reminder can arrive up to about 15 minutes after the time you pick.

**a. Add the tables.** In Supabase **SQL Editor**, run [`supabase/notifications.sql`](supabase/notifications.sql).

**b. Make the push keys.** In this folder run:

```
npm run vapid
```

It prints a **public** and a **private** key. Put the public one in `.env.local`:

```
VITE_VAPID_PUBLIC_KEY=the-public-key
```

(and add the same variable in Netlify/Vercel's environment settings, then redeploy). Keep the private one for the next step.

**c. Deploy the function.** The Supabase command line tool does this; it runs through `npx`, with nothing to install.
In this folder (use your own project ID, the part before `.supabase.co`; make up the cron secret, any long random text):

```
npx supabase login
npx supabase link --project-ref YOUR-PROJECT-ID
npx supabase secrets set VAPID_PUBLIC_KEY=the-public-key VAPID_PRIVATE_KEY=the-private-key VAPID_SUBJECT=mailto:you@example.com CRON_SECRET=make-up-a-long-random-string
npx supabase functions deploy notify
```

**d. Schedule it.** The simplest way is SQL, which does not depend on where the dashboard keeps its Cron page:
open **SQL Editor** > **New query**, paste [`supabase/schedule.sql`](supabase/schedule.sql), replace the two values marked
`CHANGE ME` (your project address, and the same `CRON_SECRET` you set above), and **Run**. It runs the function every 15 minutes.
(Prefer the dashboard? Look for **Integrations** in the main left-hand icon bar, not Project Settings, then **Cron**: schedule
`*/15 * * * *`, type Supabase Edge Function, pick `notify`, method POST, and add a header `x-cron-secret` with your secret.)

To confirm it is running, run `select * from cron.job;` (you should see `notify-reminders`), and a few minutes after a 15-minute mark
`select status_code, content from net._http_response order by created desc limit 5;` should show a 200 reply like `{"checked":1,"sent":0}`.
A 401 means the secret in the job does not match the one on the function.

**e. Turn it on.** Redeploy the app, open it from the Home Screen, sign in, then Profile tab > **Reminders** > switch
**Workout reminders** on and allow notifications when iOS asks. Tap **Send a test**: a notification should arrive in
a few seconds. That proves every link in the chain (phone, push service, your function, your keys).

How it decides: the app tells your project your reminder times, your time zone and your next two weeks of workouts
whenever any of them change. Each run, the function sends the night-before message if tomorrow is a workout day, and the
morning message if today is one that you have not finished. A reminder is never sent twice, and never more than two hours late.
If you do not open the app for two weeks, the plan it last reported runs out and reminders stop until you open it again.

If **Send a test** fails, the message ends with an HTTP number that says why:
- **404 / "function was not found"**: the function is not deployed. Run `npx supabase functions deploy notify`.
- **401 with "Invalid JWT"**: the deployed copy still has the gateway check on. Redeploy (`config.toml` turns it off).
- **401 with "sign-in was not accepted"**: sign out and back in, then retry.
- **500 "missing settings"**: a secret is not set. Run `npx supabase secrets list`; you need VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (starting with `mailto:`) and CRON_SECRET.
- **500 "push keys were rejected"**: the two VAPID keys are not a matching pair. Run `npm run vapid` again and set both.
- **"could not reach this device" with 401 or 403**: the public key in the Netlify build (`VITE_VAPID_PUBLIC_KEY`) is not the same as the server's `VAPID_PUBLIC_KEY`. Rebuild with the right one, upload `dist`, then turn reminders off and on in the app.
- More detail: `npx supabase functions logs notify`, or Edge Functions > notify > Logs in the dashboard.
If the test works but real reminders do not: the schedule is missing or its `x-cron-secret` does not match (see the checks in step d).
If you switch accounts on one phone, switch reminders off and on again after signing in.

## 8. Optional: workouts in Google Calendar

Puts your workouts in Google Calendar (or Apple Calendar, Outlook) as a calendar you subscribe to: each planned workout for
the next eight weeks, with its exercises, and each finished one, with what you logged. They are all-day events, so they
never block time. It needs cloud backup (steps 1 to 5) and one small function; reminders are not needed.

**a. Add the table.** In Supabase **SQL Editor**, run [`supabase/calendar.sql`](supabase/calendar.sql).

**b. Deploy the function.** In this folder (skip the first two lines if you already did them for reminders):

```
npx supabase login
npx supabase link --project-ref YOUR-PROJECT-ID
npx supabase functions deploy calendar
```

`supabase/config.toml` already tells Supabase not to require a sign-in token for it: calendar apps can't sign in.
The secret, random part of the link is what keeps it private.

**c. Turn it on.** In the app: Profile tab > **Calendar** > switch **Workout calendar** on, then tap
**Add to Google Calendar** and confirm **Add** on the Google page. (On a phone, if Google opens its app instead
and doesn't offer to add it, use the same button on a computer; a calendar added there shows up on your phone too.)
For Apple Calendar or Outlook, tap **Copy link** and add it as a subscribed calendar.

How it works: whenever your plan or history changes, the app uploads the calendar's events to your project, and the
`calendar` function serves them at the link. Google checks a subscribed calendar every few hours, so a change in the app
can take a while to appear there; you can't make Google check sooner. The upcoming eight weeks are as of the last time
you opened the app.

If something goes wrong:

- **The switch shows an error mentioning `calendar_feeds`**: step a was skipped. Run `supabase/calendar.sql`.
- **Google says it couldn't add the calendar, or it stays empty**: the function is not deployed (step b). To check,
  open the copied link in a browser: it should download `workouts.ics`. "Calendar not found" means the link was turned
  off or replaced; "requested function was not found" means the function isn't deployed.
- **You shared the link by mistake**: tap **make a new link**. The old one stops working; add the calendar again with the new one.

## Good to know

- **Forgot your password?** The app has no email-based reset (reset links open in Safari, which is a
  separate world from an iPhone home-screen app, so it would not work reliably). While signed in you can
  use **Change password** in the Set-up tab. If you are locked out, run this in the Supabase **SQL Editor**
  with your own email and a new password:

  ```sql
  update auth.users
  set encrypted_password = crypt('A-NEW-PASSWORD', gen_salt('bf')), updated_at = now()
  where email = 'you@example.com';
  ```

  (If it says `crypt` does not exist, use `extensions.crypt` and `extensions.gen_salt`.) Then sign in with it.
- **iPhone.** Open the site in Safari, then Share > Add to Home Screen. Sign in inside the home-screen app.
- **Signing out** keeps the data on that device; it just stops syncing.
- **Free-tier pause.** Free Supabase projects pause after a week with no activity. Opening the app and
  backing up counts as activity; if a project does pause you can restore it from the dashboard with no data loss.
- **Hosting.** `npm run build` makes a static `dist/` folder you can put on any static host. Set the two
  `VITE_` values in that host's build settings.
