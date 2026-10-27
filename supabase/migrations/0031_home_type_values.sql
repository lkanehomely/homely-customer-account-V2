-- ============================================================================
-- Per-unit valuations for multi-unit developments.
--
-- Each unit (home_types row) can carry a current value and a projected value
-- (at option exercise). These roll up to the development total and each
-- partner's portfolio value — units are the source of truth; the development-
-- level partner_properties.current_value/projected_value remain the fallback
-- for single-let homes with no units.
--
-- WHY A SEPARATE TABLE (not columns on home_types):
--   home_types is PUBLICLY readable (policy `home_types_read … using (true)`,
--   relaxed in 0002 so the logged-out marketing website can read listings) and
--   every reader selects `home_types(*)`. Valuations are confidential partner
--   data, so they must NOT sit on a public-readable row. This table is private:
--   staff read/write everything; a partner reads a unit's value only for a
--   development they hold (via partner_properties RLS, which already covers both
--   the primary auth user and partner_members through my_partner_ids()).
--
-- Additive + idempotent. Apply after 0030.
-- ============================================================================

create table if not exists public.home_type_values (
  home_type_id     uuid primary key references public.home_types(id) on delete cascade,
  current_value    numeric,
  projected_value  numeric,
  updated_at       timestamptz not null default now()
);

alter table public.home_type_values enable row level security;

-- Confidential: never readable by anonymous visitors (the marketing site).
revoke all on public.home_type_values from anon;

-- Staff: full read/write.
drop policy if exists home_type_values_staff_all on public.home_type_values;
create policy home_type_values_staff_all on public.home_type_values
  for all using (public.is_staff()) with check (public.is_staff());

-- Partner: read a unit's value only when they can see a partner_property for the
-- same development. The partner_properties subquery is itself RLS-filtered to the
-- caller's holdings (my_partner_ids(), i.e. primary + members), so this grants a
-- partner read access to exactly the units in developments they hold — no more.
drop policy if exists home_type_values_partner_read on public.home_type_values;
create policy home_type_values_partner_read on public.home_type_values
  for select using (
    public.is_staff()
    or exists (
      select 1
      from public.home_types ht
      join public.partner_properties pp on pp.home_id = ht.home_id
      where ht.id = home_type_values.home_type_id
    )
  );

drop trigger if exists home_type_values_touch on public.home_type_values;
create trigger home_type_values_touch before update on public.home_type_values
  for each row execute function public.touch_updated_at();
