-- Login tracking. One row per sign-in to the customer / partner / staff portal,
-- written by /api/track-login (server route) with the signed-in user's own
-- session, so RLS keeps customers to their own rows while staff see everything.
-- session_id is the Supabase JWT session claim: unique per sign-in, so repeat
-- pings from the same browser session collapse into one row. Idempotent.

create table if not exists public.login_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  session_id  text unique,
  email       text,
  role        text not null default 'customer',   -- customer | partner | staff
  method      text not null default 'session',    -- password | signup | link | session
  ip          text,
  user_agent  text,
  created_at  timestamptz not null default now()
);

create index if not exists login_events_user_created_idx
  on public.login_events (user_id, created_at desc);
create index if not exists login_events_created_idx
  on public.login_events (created_at desc);

alter table public.login_events enable row level security;

drop policy if exists "login_events: insert own" on public.login_events;
create policy "login_events: insert own" on public.login_events
  for insert with check (user_id = auth.uid());

drop policy if exists "login_events: read own" on public.login_events;
create policy "login_events: read own" on public.login_events
  for select using (user_id = auth.uid());

drop policy if exists "login_events: staff read all" on public.login_events;
create policy "login_events: staff read all" on public.login_events
  for select using (public.is_staff());
