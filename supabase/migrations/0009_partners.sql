-- ============================================================================
-- Homely Account — investor / development partner portal
-- Adds the partner role, the partner directory, and the assignments that tie a
-- partner (and an applicant) to a property, plus the milestones, payments and
-- documents a partner sees in their portal. Run after 0001–0008. Idempotent.
--
-- Model:
--   auth.users 1—1 partners           (a partner login)
--   partners   1—* partner_properties (a development the partner holds)
--   homes      1—* partner_properties (reuses the existing listings table)
--   partner_properties 1—* partner_milestones / partner_payments
--   partners   1—* partner_documents
-- The applicant on a property is the customer whose customer_lifecycle.
-- assigned_home_id points at that home — no new column needed.
--
-- Auth scopes: a partner sees only their own rows (RLS via partners.auth_user_id
-- = auth.uid()); staff (app_metadata.role = 'staff') see/write everything.
-- ============================================================================

-- ── Ensure profiles.role exists, allowing 'partner' ──────────────────────────
-- Self-contained: if 0008 was never applied, add the column here so this
-- migration stands alone. Then widen the check to include 'partner'.
alter table public.profiles
  add column if not exists role text not null default 'customer';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('customer', 'staff', 'partner'));

-- Mirror the auth app_metadata.role onto profiles.role so a granted partner (or
-- staff) is reflected here — used to keep partners out of the customer pipeline.
-- Idempotent; harmless if 0008 already installed the same trigger/backfill.
create or replace function public.sync_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.profiles
    set role = coalesce(new.raw_app_meta_data ->> 'role', 'customer')
    where id = new.id;
  return new;
end;
$$;
drop trigger if exists on_auth_user_role_change on auth.users;
create trigger on_auth_user_role_change
  after update of raw_app_meta_data on auth.users
  for each row execute function public.sync_profile_role();

-- Backfill existing profiles from the current auth role.
update public.profiles p
  set role = coalesce(
    (select u.raw_app_meta_data ->> 'role' from auth.users u where u.id = p.id),
    'customer'
  );

-- Staff-or-partner helper mirrors public.is_staff().
create or replace function public.is_partner()
returns boolean language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'partner', false);
$$;

-- ── Enums ────────────────────────────────────────────────────────────────────
do $$ begin
  create type partner_type    as enum ('capital', 'development', 'investor');
exception when duplicate_object then null; end $$;
do $$ begin
  create type build_status    as enum ('in-construction', 'fit-out', 'complete', 'handed-over', 'reserved');
exception when duplicate_object then null; end $$;
do $$ begin
  create type milestone_state as enum ('done', 'in-progress', 'upcoming');
exception when duplicate_object then null; end $$;
do $$ begin
  create type ppayment_kind   as enum ('drawdown', 'distribution', 'return');
exception when duplicate_object then null; end $$;
do $$ begin
  create type ppayment_state  as enum ('paid', 'due', 'scheduled', 'missed');
exception when duplicate_object then null; end $$;

-- ── partners — the partner login + directory record ──────────────────────────
create table if not exists public.partners (
  id                    uuid primary key default gen_random_uuid(),
  auth_user_id          uuid unique references auth.users(id) on delete set null, -- null until they sign in
  name                  text not null,
  type                  partner_type not null default 'capital',
  contact               text,
  email                 text,
  since                 date not null default current_date,
  relationship_manager  text,
  rm_email              text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index if not exists partners_auth_idx on public.partners(auth_user_id);
drop trigger if exists partners_touch on public.partners;
create trigger partners_touch before update on public.partners
  for each row execute function public.touch_updated_at();

-- ── partner_properties — a development a partner holds, with capital terms ────
create table if not exists public.partner_properties (
  id                   uuid primary key default gen_random_uuid(),
  partner_id           uuid not null references public.partners(id) on delete cascade,
  home_id              text not null references public.homes(id) on delete cascade,
  committed            numeric,
  deployed             numeric,
  ownership_pct        numeric,
  projected_yield_pct  numeric,
  term_months          int default 36,
  entry_value          numeric,
  current_value        numeric,
  gdv                  numeric,
  units                int,
  units_sold           int,
  build_status         build_status not null default 'in-construction',
  -- Applicant snapshot: the partner sees WHO is assigned and their stage, but
  -- never the applicant's profiles/documents rows. Staff write this snapshot at
  -- assignment time (assignApplicantToProperty), so partner access needs no read
  -- policy on profiles/customer_lifecycle at all.
  applicant_name       text,
  applicant_stage      text,
  applicant_progress   int,
  applicant_move_in    date,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  unique (partner_id, home_id)
);
create index if not exists partner_properties_partner_idx on public.partner_properties(partner_id);
create index if not exists partner_properties_home_idx on public.partner_properties(home_id);
drop trigger if exists partner_properties_touch on public.partner_properties;
create trigger partner_properties_touch before update on public.partner_properties
  for each row execute function public.touch_updated_at();

-- ── partner_milestones — construction timeline per development ────────────────
create table if not exists public.partner_milestones (
  id                    uuid primary key default gen_random_uuid(),
  partner_property_id   uuid not null references public.partner_properties(id) on delete cascade,
  label                 text not null,
  due_date              date,
  status                milestone_state not null default 'upcoming',
  sort                  int not null default 0
);
create index if not exists partner_milestones_pp_idx on public.partner_milestones(partner_property_id);

-- ── partner_payments — drawdowns & distributions per development ──────────────
create table if not exists public.partner_payments (
  id                    uuid primary key default gen_random_uuid(),
  partner_property_id   uuid not null references public.partner_properties(id) on delete cascade,
  label                 text not null,
  due_date              date,
  amount                numeric not null,
  kind                  ppayment_kind not null,
  status                ppayment_state not null default 'scheduled',
  created_at            timestamptz not null default now()
);
create index if not exists partner_payments_pp_idx on public.partner_payments(partner_property_id);

-- ── partner_documents — data-room files (portfolio- or property-level) ────────
create table if not exists public.partner_documents (
  id            uuid primary key default gen_random_uuid(),
  partner_id    uuid not null references public.partners(id) on delete cascade,
  home_id       text references public.homes(id) on delete set null, -- null = portfolio-wide
  title         text not null,
  category      text,
  doc_date      date not null default current_date,
  storage_path  text,
  size          text,
  created_at    timestamptz not null default now()
);
create index if not exists partner_documents_partner_idx on public.partner_documents(partner_id);

-- ============================================================================
-- Row-Level Security
-- A partner sees only rows for the partner record linked to their auth user.
-- Staff see/write everything. Homes remain readable by any authenticated user
-- (existing policy), so partner joins to homes work.
-- ============================================================================
alter table public.partners           enable row level security;
alter table public.partner_properties enable row level security;
alter table public.partner_milestones enable row level security;
alter table public.partner_payments   enable row level security;
alter table public.partner_documents  enable row level security;

-- partners: partner reads own; staff all.
drop policy if exists partners_read on public.partners;
create policy partners_read on public.partners
  for select using (auth_user_id = auth.uid() or public.is_staff());
drop policy if exists partners_staff_write on public.partners;
create policy partners_staff_write on public.partners
  for all using (public.is_staff()) with check (public.is_staff());

-- partner_properties: partner reads their own developments; staff write.
drop policy if exists partner_properties_read on public.partner_properties;
create policy partner_properties_read on public.partner_properties
  for select using (
    public.is_staff()
    or partner_id in (select id from public.partners where auth_user_id = auth.uid())
  );
drop policy if exists partner_properties_staff_write on public.partner_properties;
create policy partner_properties_staff_write on public.partner_properties
  for all using (public.is_staff()) with check (public.is_staff());

-- milestones / payments: readable when the parent partner_property is; staff write.
drop policy if exists partner_milestones_read on public.partner_milestones;
create policy partner_milestones_read on public.partner_milestones
  for select using (
    public.is_staff()
    or partner_property_id in (
      select pp.id from public.partner_properties pp
      join public.partners p on p.id = pp.partner_id
      where p.auth_user_id = auth.uid()
    )
  );
drop policy if exists partner_milestones_staff_write on public.partner_milestones;
create policy partner_milestones_staff_write on public.partner_milestones
  for all using (public.is_staff()) with check (public.is_staff());

drop policy if exists partner_payments_read on public.partner_payments;
create policy partner_payments_read on public.partner_payments
  for select using (
    public.is_staff()
    or partner_property_id in (
      select pp.id from public.partner_properties pp
      join public.partners p on p.id = pp.partner_id
      where p.auth_user_id = auth.uid()
    )
  );
drop policy if exists partner_payments_staff_write on public.partner_payments;
create policy partner_payments_staff_write on public.partner_payments
  for all using (public.is_staff()) with check (public.is_staff());

-- documents: partner reads their own; staff write.
drop policy if exists partner_documents_read on public.partner_documents;
create policy partner_documents_read on public.partner_documents
  for select using (
    public.is_staff()
    or partner_id in (select id from public.partners where auth_user_id = auth.uid())
  );
drop policy if exists partner_documents_staff_write on public.partner_documents;
create policy partner_documents_staff_write on public.partner_documents
  for all using (public.is_staff()) with check (public.is_staff());

-- NOTE: partners never read public.profiles or public.customer_lifecycle. The
-- applicant they see is the staff-written snapshot on partner_properties
-- (applicant_name / applicant_stage / applicant_progress / applicant_move_in),
-- so personal data stays private to Homely + the applicant.
