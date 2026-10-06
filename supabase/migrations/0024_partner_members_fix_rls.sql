-- ============================================================================
-- Fix partner_members RLS infinite recursion.
--
-- Migration 0023 added partner_members_admin_write as FOR ALL (which includes
-- SELECT) with a USING clause that queries partner_members directly:
--     exists (select 1 from public.partner_members pm where ...)
-- On any SELECT, Postgres evaluates this subquery, which re-triggers the same
-- policy, which re-triggers the subquery … 500.
--
-- Fix:
--   1. is_partner_admin(partner_id) SECURITY DEFINER helper that bypasses RLS
--      so the self-reference doesn't recurse.
--   2. Narrow the write policies to just INSERT / UPDATE / DELETE (not SELECT),
--      so reads only consult partner_members_read.
-- Idempotent.
-- ============================================================================

create or replace function public.is_partner_admin(p_partner_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.partner_members
     where partner_id = p_partner_id
       and auth_user_id = auth.uid()
       and role = 'admin'
       and status = 'active'
  );
$$;
revoke all on function public.is_partner_admin(uuid) from public;
grant execute on function public.is_partner_admin(uuid) to authenticated;

-- Drop the FOR ALL policy that was triggering on SELECT.
drop policy if exists partner_members_admin_write on public.partner_members;

-- Replace with per-command policies that run only on writes.
drop policy if exists partner_members_insert on public.partner_members;
create policy partner_members_insert on public.partner_members
  for insert with check (
    public.is_staff() or public.is_partner_admin(partner_id)
  );

drop policy if exists partner_members_update on public.partner_members;
create policy partner_members_update on public.partner_members
  for update using (
    public.is_staff() or public.is_partner_admin(partner_id)
  ) with check (
    public.is_staff() or public.is_partner_admin(partner_id)
  );

drop policy if exists partner_members_delete on public.partner_members;
create policy partner_members_delete on public.partner_members
  for delete using (
    public.is_staff() or public.is_partner_admin(partner_id)
  );

-- partner_members_read from 0023 stays unchanged — it already uses
-- my_partner_ids() which is SECURITY DEFINER, so no recursion risk there.
