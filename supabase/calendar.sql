-- Home Strength Planner: calendar feed (subscribe to your workouts in Google Calendar).
-- Run this in Supabase > SQL Editor > New query, after schema.sql. Safe to run twice.

-- One row per user who turned the feed on. The token is the secret part of the feed link; the events are
-- the workouts as the app last reported them (recent finished ones and the next eight weeks).
create table if not exists public.calendar_feeds (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  token      text not null unique,
  events     jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.calendar_feeds enable row level security;

drop policy if exists "calendar_feeds: own row" on public.calendar_feeds;
create policy "calendar_feeds: own row" on public.calendar_feeds
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- The calendar function reads this table with the service role, looking a row up by its token.
