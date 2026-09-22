-- ============================================================================
-- Property document sharing. Homely adds a property's agreements (tenancy,
-- purchase option, side letters, platform services) on the admin property page;
-- they land in partner_documents (home_id set) and show in the OWNER's data
-- room. Agreements flagged tenant_visible also show to the assigned TENANT
-- (the customer whose customer_lifecycle.assigned_home_id = that home).
--
-- Files live in the private partner-docs bucket. Tenant-visible files are stored
-- under <partner_id>/<home_id>/tenant/... so a storage policy can grant the
-- tenant read access to exactly those, without exposing owner-only files.
-- Run after 0009–0013. Idempotent.
-- ============================================================================

alter table public.partner_documents add column if not exists tenant_visible boolean not null default false;

-- Tenant can read the tenant-visible agreements for the home they occupy.
drop policy if exists partner_documents_tenant_read on public.partner_documents;
create policy partner_documents_tenant_read on public.partner_documents
  for select using (
    tenant_visible = true
    and home_id is not null
    and home_id = (select assigned_home_id from public.customer_lifecycle where profile_id = auth.uid())
  );

-- Storage: tenant may read files under their home's /tenant/ subfolder only.
drop policy if exists partner_docs_tenant_read on storage.objects;
create policy partner_docs_tenant_read on storage.objects
  for select using (
    bucket_id = 'partner-docs'
    and (storage.foldername(name))[3] = 'tenant'
    and (storage.foldername(name))[2] = (select assigned_home_id from public.customer_lifecycle where profile_id = auth.uid())
  );

-- Demo: surface Clós na Croise's tenancy + purchase-option agreements to its
-- occupier (the demo customer is assigned this home). File uploads are separate.
update public.partner_documents set tenant_visible = true
where home_id = 'clos-na-croise' and category in ('Tenancy Agreements', 'Purchase Option Agreements');
