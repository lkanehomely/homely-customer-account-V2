-- ============================================================================
-- Homely Account — initial schema
-- Maps the prototype's lib/data/* seams to real, per-user Postgres tables.
-- Run against a fresh Supabase project (SQL editor, or `supabase db push`).
--
-- Ownership model:
--   auth.users  1—1  profiles  1—1  customer_lifecycle
--   customer    1—*  {applications, saved_homes, viewed_homes, viewings,
--                     waitlist, messages, payments, document_status, celebrations}
--   customer    *—1  assigned home (homes)          via customer_lifecycle
--   homes       1—*  home_types
--
-- Auth scopes: a customer sees only their own rows (RLS = auth.uid()).
-- Staff (app_metadata.role = 'staff') see/write everything — same rows,
-- second scope. This is the real version of admin.js's faked `live` flag.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ── Enums ───────────────────────────────────────────────────────────────────
create type home_preference   as enum ('available', 'own');
create type lifecycle_stage   as enum ('preparing', 'approved', 'moved-in', 'purchased');
create type doc_state         as enum ('needed', 'uploading', 'review', 'accepted', 'rejected');
create type application_state as enum ('under-review', 'approved', 'declined');
create type message_sender    as enum ('advisor', 'customer');
create type payment_kind      as enum ('rent', 'option');
create type payment_state     as enum ('scheduled', 'paid', 'missed');
create type home_state        as enum ('available', 'reserved', 'coming-soon', 'let');

-- ── Helpers ─────────────────────────────────────────────────────────────────
-- Staff check driven by the JWT app_metadata.role claim (set on staff users).
create or replace function public.is_staff()
returns boolean
language sql stable
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'staff',
    false
  );
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── profiles (== auth.users) — the record admin + account share ──────────────
create table public.profiles (
  id                uuid primary key references auth.users(id) on delete cascade,
  first_name        text,
  last_name         text,
  email             text,
  phone             text,
  dob               date,
  address_line1     text,
  address_city      text,
  address_county    text,
  eircode           text,
  co_applicant      jsonb   not null default '{"name":"","email":""}'::jsonb,
  home_preference   home_preference,               -- null until chosen
  comms             jsonb   not null default '{"paymentReminders":true,"journeyUpdates":true,"newHomes":true,"newsletter":false}'::jsonb,
  channels          jsonb   not null default '{"email":true,"sms":true}'::jsonb,
  member_since      date    not null default current_date,
  hubspot_contact_id text,                         -- link to HubSpot contact
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Auto-create a profile row when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  insert into public.customer_lifecycle (profile_id)
  values (new.id)
  on conflict (profile_id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── homes (listings) — reference data ────────────────────────────────────────
create table public.homes (
  id             text primary key,               -- slug, e.g. 'riverside-manor-kildare'
  name           text not null,
  town           text,
  county         text,
  property_type  text,
  beds           int,
  baths          int,
  size_sqm       int,
  ber            text,
  monthly        numeric,
  price          numeric,
  setup_fee      numeric,
  term_months    int,
  status         home_state not null default 'available',
  remaining      int,
  available_from text,
  tone           text,                           -- brand accent for the card
  photo          text,
  gallery        jsonb not null default '[]'::jsonb,
  features       jsonb not null default '[]'::jsonb,
  blurb          text,
  created_at     timestamptz not null default now()
);

create table public.home_types (
  id       uuid primary key default gen_random_uuid(),
  home_id  text not null references public.homes(id) on delete cascade,
  name     text,
  spec     text,
  rent     numeric,
  option   numeric,
  note     text,
  sort     int not null default 0
);
create index home_types_home_id_idx on public.home_types(home_id);

-- ── customer_lifecycle — admin writes, account reads ─────────────────────────
create table public.customer_lifecycle (
  profile_id       uuid primary key references public.profiles(id) on delete cascade,
  stage            lifecycle_stage not null default 'preparing',
  assigned_home_id text references public.homes(id) on delete set null,
  move_in_date     date,
  updated_by       uuid references auth.users(id),  -- staff who last changed it
  updated_at       timestamptz not null default now()
);
create trigger lifecycle_touch before update on public.customer_lifecycle
  for each row execute function public.touch_updated_at();

-- ── plans — the agreement once approved (replaces journey.js constants) ───────
create table public.plans (
  profile_id     uuid primary key references public.profiles(id) on delete cascade,
  rent           numeric,
  option_amount  numeric,
  term_months    int not null default 36,
  est_value      numeric,
  start_date     date,
  option_to_buy  date,
  updated_at     timestamptz not null default now()
);
create trigger plans_touch before update on public.plans
  for each row execute function public.touch_updated_at();

-- ── documents — status per checklist item (config stays in code) ─────────────
create table public.document_status (
  id              uuid primary key default gen_random_uuid(),
  profile_id      uuid not null references public.profiles(id) on delete cascade,
  item_id         text not null,                 -- matches documents.js item ids
  status          doc_state not null default 'needed',
  storage_path    text,                          -- object in the `documents` bucket
  reviewed_by     uuid references auth.users(id),
  reviewed_at     timestamptz,
  rejection_reason text,
  updated_at      timestamptz not null default now(),
  unique (profile_id, item_id)
);
create trigger document_status_touch before update on public.document_status
  for each row execute function public.touch_updated_at();

-- ── applications — customer × home; synced to a HubSpot deal ──────────────────
create table public.applications (
  id             uuid primary key default gen_random_uuid(),
  profile_id     uuid not null references public.profiles(id) on delete cascade,
  home_id        text references public.homes(id) on delete set null, -- null = own-home
  status         application_state not null default 'under-review',
  applicant      jsonb,
  hubspot_deal_id text,
  created_at     timestamptz not null default now()
);
create index applications_profile_idx on public.applications(profile_id);

-- ── saved / viewed / viewings / waitlist ─────────────────────────────────────
create table public.saved_homes (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  home_id    text not null references public.homes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, home_id)
);

create table public.viewed_homes (
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  home_id     text not null references public.homes(id) on delete cascade,
  last_viewed timestamptz not null default now(),
  primary key (profile_id, home_id)
);

create table public.viewings (
  id             uuid primary key default gen_random_uuid(),
  profile_id     uuid not null references public.profiles(id) on delete cascade,
  home_id        text references public.homes(id) on delete set null,
  requested_for  timestamptz,
  status         text not null default 'requested',
  hubspot_meeting_id text,
  created_at     timestamptz not null default now()
);
create index viewings_profile_idx on public.viewings(profile_id);

create table public.waitlist (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  notes      text,
  created_at timestamptz not null default now()
);

-- ── messages — thread per customer (delete demo autoReplyFor) ─────────────────
create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  sender     message_sender not null,
  advisor_id uuid references auth.users(id),
  body       text not null,
  created_at timestamptz not null default now(),
  read_at    timestamptz
);
create index messages_profile_idx on public.messages(profile_id, created_at);

-- ── payments — ledger (replaces payments.js module singletons) ────────────────
create table public.payments (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  due_date   date not null,
  amount     numeric not null,
  kind       payment_kind not null,
  status     payment_state not null default 'scheduled',
  paid_at    timestamptz,
  created_at timestamptz not null default now()
);
create index payments_profile_idx on public.payments(profile_id, due_date);

-- ── celebrations — one-time "seen" flags (achievements are derived) ──────────
create table public.celebrations (
  profile_id   uuid not null references public.profiles(id) on delete cascade,
  milestone_id text not null,
  seen_at      timestamptz not null default now(),
  primary key (profile_id, milestone_id)
);

-- ============================================================================
-- Row-Level Security
-- Pattern: owner (profile_id = auth.uid()) OR staff. Homes are readable by any
-- signed-in user; only staff write them.
-- ============================================================================
alter table public.profiles           enable row level security;
alter table public.customer_lifecycle enable row level security;
alter table public.plans              enable row level security;
alter table public.homes              enable row level security;
alter table public.home_types         enable row level security;
alter table public.document_status    enable row level security;
alter table public.applications       enable row level security;
alter table public.saved_homes        enable row level security;
alter table public.viewed_homes       enable row level security;
alter table public.viewings           enable row level security;
alter table public.waitlist           enable row level security;
alter table public.messages           enable row level security;
alter table public.payments           enable row level security;
alter table public.celebrations       enable row level security;

-- profiles: owner read+update; staff all; insert handled by trigger.
create policy profiles_owner_select on public.profiles
  for select using (id = auth.uid() or public.is_staff());
create policy profiles_owner_update on public.profiles
  for update using (id = auth.uid() or public.is_staff());
create policy profiles_staff_write on public.profiles
  for insert with check (id = auth.uid() or public.is_staff());

-- lifecycle: owner reads; only staff write (the journey stage is admin-owned).
create policy lifecycle_read on public.customer_lifecycle
  for select using (profile_id = auth.uid() or public.is_staff());
create policy lifecycle_staff_write on public.customer_lifecycle
  for all using (public.is_staff()) with check (public.is_staff());

-- plans: owner reads; staff write.
create policy plans_read on public.plans
  for select using (profile_id = auth.uid() or public.is_staff());
create policy plans_staff_write on public.plans
  for all using (public.is_staff()) with check (public.is_staff());

-- homes + home_types: any signed-in user reads; staff write.
create policy homes_read on public.homes
  for select using (auth.role() = 'authenticated');
create policy homes_staff_write on public.homes
  for all using (public.is_staff()) with check (public.is_staff());
create policy home_types_read on public.home_types
  for select using (auth.role() = 'authenticated');
create policy home_types_staff_write on public.home_types
  for all using (public.is_staff()) with check (public.is_staff());

-- document_status: owner may create/update their own; staff review any.
create policy documents_owner_all on public.document_status
  for all using (profile_id = auth.uid() or public.is_staff())
  with check (profile_id = auth.uid() or public.is_staff());

-- applications / saved / viewed / viewings / waitlist / celebrations:
-- owner full control of their own rows; staff full access.
create policy applications_owner_all on public.applications
  for all using (profile_id = auth.uid() or public.is_staff())
  with check (profile_id = auth.uid() or public.is_staff());
create policy saved_owner_all on public.saved_homes
  for all using (profile_id = auth.uid() or public.is_staff())
  with check (profile_id = auth.uid() or public.is_staff());
create policy viewed_owner_all on public.viewed_homes
  for all using (profile_id = auth.uid() or public.is_staff())
  with check (profile_id = auth.uid() or public.is_staff());
create policy viewings_owner_all on public.viewings
  for all using (profile_id = auth.uid() or public.is_staff())
  with check (profile_id = auth.uid() or public.is_staff());
create policy waitlist_owner_all on public.waitlist
  for all using (profile_id = auth.uid() or public.is_staff())
  with check (profile_id = auth.uid() or public.is_staff());
create policy celebrations_owner_all on public.celebrations
  for all using (profile_id = auth.uid() or public.is_staff())
  with check (profile_id = auth.uid() or public.is_staff());

-- messages: owner reads their thread + may send (as customer); staff read/write any.
create policy messages_read on public.messages
  for select using (profile_id = auth.uid() or public.is_staff());
create policy messages_customer_send on public.messages
  for insert with check (
    (profile_id = auth.uid() and sender = 'customer') or public.is_staff()
  );
create policy messages_owner_update on public.messages   -- mark read
  for update using (profile_id = auth.uid() or public.is_staff());

-- payments: owner reads; staff write (the ledger is system/admin-owned).
create policy payments_read on public.payments
  for select using (profile_id = auth.uid() or public.is_staff());
create policy payments_staff_write on public.payments
  for all using (public.is_staff()) with check (public.is_staff());

-- ============================================================================
-- Storage: private `documents` bucket. Files live at documents/<profile_id>/...
-- Owner reads/writes their own folder; staff read/write all.
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy documents_bucket_read on storage.objects
  for select using (
    bucket_id = 'documents'
    and (public.is_staff() or (storage.foldername(name))[1] = auth.uid()::text)
  );
create policy documents_bucket_write on storage.objects
  for insert with check (
    bucket_id = 'documents'
    and (public.is_staff() or (storage.foldername(name))[1] = auth.uid()::text)
  );
create policy documents_bucket_update on storage.objects
  for update using (
    bucket_id = 'documents'
    and (public.is_staff() or (storage.foldername(name))[1] = auth.uid()::text)
  );
create policy documents_bucket_delete on storage.objects
  for delete using (
    bucket_id = 'documents'
    and (public.is_staff() or (storage.foldername(name))[1] = auth.uid()::text)
  );
