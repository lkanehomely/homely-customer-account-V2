-- ============================================================================
-- Make partner_members a live, self-service table.
--
-- Changes vs 0021:
--  * auth_user_id becomes nullable so staff can pre-stage an invite before
--    the invitee has signed up. A trigger links them on first sign-in.
--  * email becomes NOT NULL (identifies the invitee until auth links).
--  * status column tracks lifecycle: pending → active → removed.
--  * RLS: a member sees every other member of partners they belong to.
--  * RLS: an admin member can insert / delete rows, not just staff.
--  * RPCs: add_partner_member(), remove_partner_member() enforce the above
--    without exposing auth.users to the client.
--  * on_auth_user_created trigger: when a user signs up, link any pending
--    partner_members rows that match their (lowercased) email.
-- Idempotent.
-- ============================================================================

-- 1. Schema changes --------------------------------------------------------
alter table public.partner_members alter column auth_user_id drop not null;
-- Backfill emails from current rows (safe no-op if already populated); then
-- enforce not-null on email going forward.
update public.partner_members pm
   set email = coalesce(pm.email, u.email)
  from auth.users u
 where u.id = pm.auth_user_id and pm.email is null;
alter table public.partner_members alter column email set not null;

alter table public.partner_members
  add column if not exists status text not null default 'active';
alter table public.partner_members drop constraint if exists partner_members_status_check;
alter table public.partner_members
  add constraint partner_members_status_check check (status in ('pending', 'active', 'removed'));

-- Prevent duplicate pending invites for the same partner+email.
create unique index if not exists partner_members_partner_email_idx
  on public.partner_members (partner_id, lower(email))
  where status in ('pending', 'active');

-- 2. RLS extensions --------------------------------------------------------
-- Replace the read policy so any member of a partner can see every other
-- member of that same partner (needed for the Team Members card).
drop policy if exists partner_members_read on public.partner_members;
create policy partner_members_read on public.partner_members
  for select using (
    public.is_staff()
    or auth_user_id = auth.uid()
    or partner_id in (select public.my_partner_ids())
  );

-- An admin member can insert / delete rows for their partner. Writes still
-- go through the RPCs below, which enforce the admin check in SQL; but the
-- RLS also allows it so the RPCs can run under caller privileges.
drop policy if exists partner_members_admin_write on public.partner_members;
create policy partner_members_admin_write on public.partner_members
  for all using (
    public.is_staff()
    or exists (
      select 1 from public.partner_members pm
       where pm.partner_id = partner_members.partner_id
         and pm.auth_user_id = auth.uid()
         and pm.role = 'admin'
         and pm.status = 'active'
    )
  ) with check (
    public.is_staff()
    or exists (
      select 1 from public.partner_members pm
       where pm.partner_id = partner_members.partner_id
         and pm.auth_user_id = auth.uid()
         and pm.role = 'admin'
         and pm.status = 'active'
    )
  );
-- Drop the narrower staff-only policy from 0021 — superseded above.
drop policy if exists partner_members_staff_write on public.partner_members;

-- 3. RPCs ------------------------------------------------------------------

-- Add a member to a partner. If the email already exists in auth.users, link
-- immediately (status = 'active'); otherwise pre-stage as 'pending' and the
-- auth.users trigger below links them on first sign-in. Caller must be staff
-- or an active admin of the partner.
create or replace function public.add_partner_member(
  p_partner_id uuid, p_email text, p_role text default 'viewer', p_name text default null
) returns public.partner_members
language plpgsql security definer set search_path = public, auth as $$
declare
  v_email text := lower(trim(p_email));
  v_user_id uuid;
  v_status text;
  v_row public.partner_members;
begin
  if not (
    public.is_staff()
    or exists (
      select 1 from public.partner_members
       where partner_id = p_partner_id
         and auth_user_id = auth.uid()
         and role = 'admin'
         and status = 'active'
    )
  ) then
    raise exception 'not authorised';
  end if;
  if v_email is null or v_email !~ '^\S+@\S+\.\S+$' then
    raise exception 'valid email required';
  end if;

  select id into v_user_id from auth.users where lower(email) = v_email limit 1;
  v_status := case when v_user_id is null then 'pending' else 'active' end;

  insert into public.partner_members (partner_id, auth_user_id, name, email, role, status)
       values (p_partner_id, v_user_id, nullif(trim(p_name), ''), v_email, coalesce(p_role, 'viewer'), v_status)
  on conflict (partner_id, lower(email)) where status in ('pending', 'active')
     do update set role = excluded.role, name = coalesce(excluded.name, public.partner_members.name)
    returning * into v_row;

  return v_row;
end;
$$;
revoke all on function public.add_partner_member(uuid, text, text, text) from public;
grant execute on function public.add_partner_member(uuid, text, text, text) to authenticated;

create or replace function public.remove_partner_member(p_member_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_partner_id uuid;
begin
  select partner_id into v_partner_id from public.partner_members where id = p_member_id;
  if v_partner_id is null then return; end if;
  if not (
    public.is_staff()
    or exists (
      select 1 from public.partner_members
       where partner_id = v_partner_id
         and auth_user_id = auth.uid()
         and role = 'admin'
         and status = 'active'
    )
  ) then
    raise exception 'not authorised';
  end if;
  delete from public.partner_members where id = p_member_id;
end;
$$;
revoke all on function public.remove_partner_member(uuid) from public;
grant execute on function public.remove_partner_member(uuid) to authenticated;

-- 4. Auto-link on sign-up ---------------------------------------------------
create or replace function public.link_pending_partner_members()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.partner_members
     set auth_user_id = new.id,
         status       = 'active'
   where auth_user_id is null
     and lower(email) = lower(new.email);
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_link_partner on auth.users;
create trigger on_auth_user_created_link_partner
  after insert on auth.users
  for each row execute function public.link_pending_partner_members();
