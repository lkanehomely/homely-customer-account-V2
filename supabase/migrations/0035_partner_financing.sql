-- ============================================================================
-- Partner-entered financing + partner self-serve document upload.
--
-- 1. partner_property_financials: each partner can record their own financing for
--    a property (development) — equity, debt and the price they paid — all
--    optional. Kept in its own table (not on partner_properties) so partners can
--    write it without any access to the staff-managed figures (current value,
--    rent, loan, etc.). Partner (owner or member) reads+writes their own; staff all.
--
-- 2. Partner document upload: partners may now add documents to their own data
--    room (previously staff-only). INSERT only — removal stays with staff so a
--    partner can't delete a Homely-shared agreement.
--
-- Additive + idempotent. Apply after 0034.
-- ============================================================================

create table if not exists public.partner_property_financials (
  partner_property_id uuid primary key references public.partner_properties(id) on delete cascade,
  equity      numeric,
  debt        numeric,
  price_paid  numeric,
  updated_at  timestamptz not null default now()
);

alter table public.partner_property_financials enable row level security;

drop policy if exists partner_property_financials_rw on public.partner_property_financials;
create policy partner_property_financials_rw on public.partner_property_financials
  for all using (
    public.is_staff()
    or partner_property_id in (
      select pp.id from public.partner_properties pp where pp.partner_id in (select public.my_partner_ids())
    )
  ) with check (
    public.is_staff()
    or partner_property_id in (
      select pp.id from public.partner_properties pp where pp.partner_id in (select public.my_partner_ids())
    )
  );

drop trigger if exists partner_property_financials_touch on public.partner_property_financials;
create trigger partner_property_financials_touch before update on public.partner_property_financials
  for each row execute function public.touch_updated_at();

-- ── Partner document upload ──────────────────────────────────────────────────
-- Partners may insert documents against their own partner record (owner/member).
-- No partner DELETE policy: only staff remove documents (protects shared agreements).
drop policy if exists partner_documents_partner_insert on public.partner_documents;
create policy partner_documents_partner_insert on public.partner_documents
  for insert with check (partner_id in (select public.my_partner_ids()));

-- Storage: partners may upload files under their own partner folder (first path
-- segment = their partner id). Staff keep full write via the 0011 policies.
drop policy if exists partner_docs_partner_insert on storage.objects;
create policy partner_docs_partner_insert on storage.objects
  for insert with check (
    bucket_id = 'partner-docs'
    and exists (
      select 1 from public.partners p
      where p.id::text = (storage.foldername(name))[1]
        and p.id in (select public.my_partner_ids())
    )
  );
