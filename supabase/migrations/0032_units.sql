-- ============================================================================
-- Individual unit-by-unit breakdown, split out from the marketing "unit type".
--
-- home_types stays the public UNIT TYPE: what the marketing website renders on
-- the availability page (beds / size / advertised rent+option / N available).
-- units is the private per-PHYSICAL-UNIT record: Unit 1, Unit 2 … each is one of
-- a unit type, with its own occupier, status, rent, option and confidential
-- current/projected valuation. Partners are still assigned at the development
-- level (partner_properties); units are the internal breakdown under that.
--
-- WHY PRIVATE: units carry occupier (personal data) and valuations
-- (confidential), so — unlike home_types, which is public so the logged-out
-- marketing site can read it — this table is never public. Staff read/write;
-- a partner reads units only for developments they hold (via partner_properties
-- RLS, which covers primary + members through my_partner_ids()).
--
-- Supersedes home_type_values (per-unit values now live on units). That table is
-- left in place to avoid a deploy-order gap; it can be dropped in a later tidy-up.
--
-- Additive + idempotent. Apply after 0031.
-- ============================================================================

create table if not exists public.units (
  id               uuid primary key default gen_random_uuid(),
  home_id          text not null references public.homes(id) on delete cascade,
  home_type_id     uuid references public.home_types(id) on delete set null, -- "1 of" this type
  label            text,            -- e.g. "Unit 1"
  occupier         text,
  status           text not null default 'available',
  rent             numeric,
  option           numeric,
  current_value    numeric,
  projected_value  numeric,
  sort             int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists units_home_idx on public.units(home_id);
create index if not exists units_home_type_idx on public.units(home_type_id);

drop trigger if exists units_touch on public.units;
create trigger units_touch before update on public.units
  for each row execute function public.touch_updated_at();

alter table public.units enable row level security;
revoke all on public.units from anon; -- confidential: never the public marketing site

drop policy if exists units_staff_all on public.units;
create policy units_staff_all on public.units
  for all using (public.is_staff()) with check (public.is_staff());

drop policy if exists units_partner_read on public.units;
create policy units_partner_read on public.units
  for select using (
    public.is_staff()
    or exists (
      select 1 from public.partner_properties pp
      where pp.home_id = units.home_id
    )
  );

-- ── Backfill ────────────────────────────────────────────────────────────────
-- Existing home_types rows that were actually used as individual units (they have
-- an occupier, or a per-unit valuation in home_type_values) become one unit each,
-- linked back to that type. Pure type rows (an N-available count, no occupier or
-- value) stay as a type only. Guarded so re-running doesn't double-insert.
insert into public.units (home_id, home_type_id, label, occupier, status, rent, option, current_value, projected_value, sort)
select ht.home_id, ht.id, ht.name, ht.occupier,
       coalesce(ht.status, 'available'),
       ht.rent, ht.option, htv.current_value, htv.projected_value, coalesce(ht.sort, 0)
from public.home_types ht
left join public.home_type_values htv on htv.home_type_id = ht.id
where (ht.occupier is not null or htv.home_type_id is not null)
  and not exists (select 1 from public.units u where u.home_type_id = ht.id);

-- Occupier now lives on the unit, not the type. Clear it on the type so the type
-- is purely the marketing record (the type editor no longer surfaces it).
update public.home_types set occupier = null where occupier is not null;
