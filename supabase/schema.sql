-- Home Strength Planner: cloud backup table.
-- Paste this whole file into Supabase > SQL Editor > New query > Run. Safe to run twice.

create table if not exists public.profiles (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  first_name    text,
  -- The app's whole state (settings, history, schedule) as one JSON document.
  data          jsonb  not null,
  -- Milliseconds timestamp from the device, used to tell which copy is newer.
  updated_at_ms bigint not null,
  created_at    timestamptz not null default now()
);

-- Row-level security: a signed-in user can only ever see and change their own row.
alter table public.profiles enable row level security;

drop policy if exists "profiles: read own"   on public.profiles;
drop policy if exists "profiles: insert own" on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;
drop policy if exists "profiles: delete own" on public.profiles;

create policy "profiles: read own"   on public.profiles for select using (auth.uid() = user_id);
create policy "profiles: insert own" on public.profiles for insert with check (auth.uid() = user_id);
create policy "profiles: update own" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "profiles: delete own" on public.profiles for delete using (auth.uid() = user_id);
