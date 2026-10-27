-- ============================================================================
-- Per-unit documents & agreements.
--
-- Documents can now be attached to a specific unit, not just the development:
--   * unit_id IS NULL  → development-level (the Homely ⇄ developer/investor
--                        agreements in the owner's data room, as before).
--   * unit_id set       → that unit's own agreements (e.g. the tenancy +
--                        purchase-option for Unit 3), visible only to that unit's
--                        occupier when tenant_visible.
--
-- Fixes the previous mess where tenant visibility was HOME-wide: every occupier
-- of a development saw all its tenant-visible docs. Now a unit's tenant sees only
-- their own unit's docs (plus any genuinely development-wide shared doc).
--
-- Storage layout for unit files (private partner-docs bucket):
--   <partner_id>/<home_id>/units/<unit_id>/<file>          (owner-only)
--   <partner_id>/<home_id>/units/<unit_id>/tenant/<file>   (also the occupier)
-- The owner read policy already covers everything under <partner_id>/… ; we add a
-- tenant read policy scoped to the unit's occupier for the /tenant/ subfolder.
--
-- Additive + idempotent. Apply after 0033.
-- ============================================================================

alter table public.partner_documents
  add column if not exists unit_id uuid references public.units(id) on delete cascade;
create index if not exists partner_documents_unit_idx on public.partner_documents(unit_id);

-- Tenant read: a unit doc is visible to that unit's occupier; a development-level
-- doc (no unit) stays visible to any occupier of the home. Replaces the 0014
-- home-wide policy so unit docs don't leak to other units' occupiers.
drop policy if exists partner_documents_tenant_read on public.partner_documents;
create policy partner_documents_tenant_read on public.partner_documents
  for select using (
    tenant_visible = true and (
      (unit_id is not null
        and unit_id in (select id from public.units where occupier_profile_id = auth.uid()))
      or
      (unit_id is null and home_id is not null
        and home_id = (select assigned_home_id from public.customer_lifecycle where profile_id = auth.uid()))
    )
  );

-- Storage: the occupier of a unit may read files under that unit's /tenant/
-- subfolder only. (Development-level shared tenant files keep using the 0014
-- <partner>/<home>/tenant/ policy.)
drop policy if exists partner_docs_unit_tenant_read on storage.objects;
create policy partner_docs_unit_tenant_read on storage.objects
  for select using (
    bucket_id = 'partner-docs'
    and (storage.foldername(name))[3] = 'units'
    and (storage.foldername(name))[5] = 'tenant'
    and (storage.foldername(name))[4] in (
      select id::text from public.units where occupier_profile_id = auth.uid()
    )
  );
