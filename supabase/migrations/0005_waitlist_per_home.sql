-- Waitlist is per-home (join the waitlist for a specific coming-soon home), not
-- one row per user. Run after 0001–0004. The table is empty, so this is trivial.
alter table public.waitlist drop constraint if exists waitlist_pkey;
alter table public.waitlist add column if not exists home_id text references public.homes(id) on delete cascade;
alter table public.waitlist add primary key (profile_id, home_id);
