-- ============================================================================
-- Auto-grant the 'partner' role — removes the manual grant-partner.sql step.
--
-- Problem (go-live blocker B1): the /partner gate in middleware checks
-- auth.users.raw_app_meta_data->>'role' (via getUser().app_metadata.role). An
-- invited partner or team member signs up and is linked into partner_members /
-- partners, but nothing ever sets their role, so they default to 'customer' and
-- are bounced to /account — they can never reach the portal. Until now the role
-- had to be set by hand (grant-partner.sql) for every partner.
--
-- Fix: whenever a user becomes (or is linked as) a partner — primary owner on
-- public.partners OR an active row in public.partner_members — set their stored
-- role to 'partner'. We write raw_app_meta_data (not a JWT custom claim) because
-- the middleware reads the stored value via getUser(), which reflects DB changes
-- on the next request. Staff are never downgraded.
--
-- This also extends the first-sign-in trigger to (a) link a primary partners row
-- created by "Add partner" (email set, auth_user_id still null) and (b) set the
-- role, so both onboarding routes are fully self-serve.
--
-- Idempotent. Run after 0023_partner_members_live.sql. Applies to the live DB;
-- not run automatically by the app build.
-- ============================================================================

-- ── Core: reconcile one user's role against their partner links ─────────────
create or replace function public.sync_partner_role(uid uuid)
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if uid is null then return; end if;

  -- Never override a staff member (they may also be partner members, e.g. Andrew
  -- on Willowtide; staff keeps /admin + /partner access via the middleware).
  if exists (select 1 from auth.users where id = uid and raw_app_meta_data->>'role' = 'staff') then
    return;
  end if;

  if exists (select 1 from public.partner_members where auth_user_id = uid and status = 'active')
     or exists (select 1 from public.partners where auth_user_id = uid) then
    update auth.users
       set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"partner"}'::jsonb
     where id = uid
       and coalesce(raw_app_meta_data->>'role', '') <> 'partner';
  end if;
end;
$$;

-- ── Trigger: when a membership row is created/linked/activated ───────────────
create or replace function public.tg_sync_partner_role_member()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.sync_partner_role(new.auth_user_id);
  return new;
end;
$$;
drop trigger if exists on_partner_member_role on public.partner_members;
create trigger on_partner_member_role
  after insert or update of auth_user_id, status on public.partner_members
  for each row execute function public.tg_sync_partner_role_member();

-- ── Primary partner row: adopt an existing auth user by email, then grant ────
-- "Add partner" inserts a partners row (email set) whose auth_user_id is null;
-- the user may already exist (e.g. invited via OTP). Link by email first (BEFORE)
-- so the order of user-creation vs row-creation doesn't matter — the
-- complementary direction (row exists first, user signs up later) is handled by
-- link_pending_partner_members below.
create or replace function public.tg_link_partner_primary()
returns trigger language plpgsql security definer set search_path = public, auth as $$
begin
  if new.auth_user_id is null and new.email is not null then
    select id into new.auth_user_id from auth.users where lower(email) = lower(new.email) limit 1;
  end if;
  return new;
end;
$$;
drop trigger if exists on_partner_primary_link on public.partners;
create trigger on_partner_primary_link
  before insert or update of email, auth_user_id on public.partners
  for each row execute function public.tg_link_partner_primary();

create or replace function public.tg_sync_partner_role_primary()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.sync_partner_role(new.auth_user_id);
  return new;
end;
$$;
drop trigger if exists on_partner_primary_role on public.partners;
create trigger on_partner_primary_role
  after insert or update of auth_user_id on public.partners
  for each row execute function public.tg_sync_partner_role_primary();

-- ── Extend first-sign-in linking: also link a primary partners row by email,
--    then reconcile the role. (Replaces the 0023 version.) ─────────────────────
create or replace function public.link_pending_partner_members()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- Link any pre-staged team-member invites for this email.
  update public.partner_members
     set auth_user_id = new.id,
         status       = 'active'
   where auth_user_id is null
     and lower(email) = lower(new.email);

  -- Link a primary partner row created by "Add partner" (email set, no auth yet).
  update public.partners
     set auth_user_id = new.id
   where auth_user_id is null
     and lower(email) = lower(new.email);

  -- Now that links are in place, grant the partner role if applicable.
  perform public.sync_partner_role(new.id);
  return new;
end;
$$;
-- Trigger itself is unchanged (still on_auth_user_created_link_partner from 0023);
-- re-assert it here so this migration is self-contained if 0023 wasn't applied.
drop trigger if exists on_auth_user_created_link_partner on auth.users;
create trigger on_auth_user_created_link_partner
  after insert on auth.users
  for each row execute function public.link_pending_partner_members();

-- ── Backfill: grant the role to everyone already linked ─────────────────────
do $$
declare r record;
begin
  for r in (
    select auth_user_id as uid from public.partner_members where auth_user_id is not null and status = 'active'
    union
    select auth_user_id from public.partners where auth_user_id is not null
  ) loop
    perform public.sync_partner_role(r.uid);
  end loop;
end
$$;
