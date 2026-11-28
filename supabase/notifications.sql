-- Home Strength Planner: workout reminders.
-- Run this in Supabase > SQL Editor > New query, after schema.sql. Safe to run twice.

-- One row per device that should receive reminders. The endpoint is the push service address for that device.
create table if not exists public.push_subscriptions (
  endpoint   text primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

-- One row per user: reminder times, time zone, and the upcoming workouts the app last reported.
create table if not exists public.reminders (
  user_id          uuid primary key references auth.users (id) on delete cascade,
  evening_on       boolean not null default true,
  evening_time     text    not null default '20:00',
  morning_on       boolean not null default true,
  morning_time     text    not null default '07:30',
  timezone         text    not null default 'UTC',
  plan             jsonb   not null default '[]'::jsonb,
  -- The workout date each reminder was last sent for, so none is sent twice.
  last_evening_for date,
  last_morning_for date,
  updated_at       timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
alter table public.reminders          enable row level security;

drop policy if exists "push_subscriptions: own rows" on public.push_subscriptions;
drop policy if exists "reminders: own row"           on public.reminders;

create policy "push_subscriptions: own rows" on public.push_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "reminders: own row" on public.reminders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- The scheduled function reads these tables with the service role, which bypasses row-level security.
