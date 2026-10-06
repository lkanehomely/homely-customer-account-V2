-- ============================================================================
-- partner_members — multi-user access to a single partner record
--
-- Model today: partners.auth_user_id is a single uuid. One partner, one login.
-- Reality: real partners (Willowtide, every one after) have multiple people
-- who need the same portal view — directors, accountants, legal counsel.
--
-- This migration adds partner_members (partner_id, auth_user_id, role) and
-- extends RLS on every partner-scoped table so a member sees the same rows
-- the primary auth_user_id would, with their own identity + audit trail.
-- partners.auth_user_id stays — it's the "primary" owner, equivalent to being
-- an admin member. The Team Members UI we already shipped in /partner/account
-- can start writing here (today it's localStorage) once an auth user exists
-- for each invitee.
--
-- Idempotent. Run after 0020_willowtide_ltd.sql.
-- ============================================================================

create table if not exists public.partner_members (
  id             uuid primary key default gen_random_uuid(),
  partner_id     uuid not null references public.partners(id)  on delete cascade,
  auth_user_id   uuid not null references auth.users(id)       on delete cascade,
  name           text,
  email          text,
  role           text not null default 'viewer',  -- viewer | admin | accountant | legal
  invited_at     timestamptz not null default now(),
  created_at     timestamptz not null default now(),
  unique (partner_id, auth_user_id)
);
create index if not exists partner_members_partner_idx on public.partner_members(partner_id);
create index if not exists partner_members_user_idx    on public.partner_members(auth_user_id);

alter table public.partner_members enable row level security;

-- A user sees their own membership rows; staff see / write everything;
-- the primary auth_user_id on the partner also sees all its member rows.
drop policy if exists partner_members_read on public.partner_members;
create policy partner_members_read on public.partner_members
  for select using (
    public.is_staff()
    or auth_user_id = auth.uid()
    or partner_id in (select id from public.partners where auth_user_id = auth.uid())
  );
drop policy if exists partner_members_staff_write on public.partner_members;
create policy partner_members_staff_write on public.partner_members
  for all using (public.is_staff()) with check (public.is_staff());

-- ── Helper: every partner_id the current user can access, from EITHER route ──
create or replace function public.my_partner_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from public.partners  where auth_user_id = auth.uid()
  union
  select partner_id from public.partner_members where auth_user_id = auth.uid();
$$;

-- ── Extend RLS reads so members get the same visibility as the primary ──────
-- Each policy below replaces its 0009 counterpart; the write policies on the
-- same tables (staff-only) stay untouched.
drop policy if exists partners_read on public.partners;
create policy partners_read on public.partners
  for select using (
    public.is_staff()
    or auth_user_id = auth.uid()
    or id in (select my_partner_ids())
  );

drop policy if exists partner_properties_read on public.partner_properties;
create policy partner_properties_read on public.partner_properties
  for select using (
    public.is_staff()
    or partner_id in (select my_partner_ids())
  );

drop policy if exists partner_milestones_read on public.partner_milestones;
create policy partner_milestones_read on public.partner_milestones
  for select using (
    public.is_staff()
    or partner_property_id in (
      select pp.id from public.partner_properties pp
      where pp.partner_id in (select my_partner_ids())
    )
  );

drop policy if exists partner_payments_read on public.partner_payments;
create policy partner_payments_read on public.partner_payments
  for select using (
    public.is_staff()
    or partner_property_id in (
      select pp.id from public.partner_properties pp
      where pp.partner_id in (select my_partner_ids())
    )
  );

drop policy if exists partner_documents_read on public.partner_documents;
create policy partner_documents_read on public.partner_documents
  for select using (
    public.is_staff()
    or partner_id in (select my_partner_ids())
  );

-- ── Seed Willowtide with Andrew + Richie (uncomment + replace uuids) ────────
-- After confirming Andrew's and Richie's auth user uuids from Supabase Dash:
--
--   insert into public.partner_members (partner_id, auth_user_id, name, email, role)
--   select p.id, u.id, u.raw_user_meta_data->>'full_name', u.email, m.role
--     from public.partners p
--     cross join (values
--       ('<ANDREW_AUTH_USER_UUID>'::uuid, 'admin'),
--       ('<RICHIE_AUTH_USER_UUID>'::uuid, 'admin')
--     ) as m(uid, role)
--     join auth.users u on u.id = m.uid
--     where p.name = 'Willowtide Ltd'
--   on conflict (partner_id, auth_user_id) do nothing;
--
-- Andrew & Richie keep their staff role on auth.users — they continue to see
-- /admin AND, via membership, see Willowtide at /partner as themselves. Any
-- future "partner-only" user (no staff role) also works via membership alone.
