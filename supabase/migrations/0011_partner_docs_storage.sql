-- ============================================================================
-- Partner document storage. A private bucket holding the partner data-room
-- files, referenced by partner_documents.storage_path (added in 0009).
-- Path convention: partner-docs/<partner_id>/<home_id|portfolio>/<filename>
--
-- Access: a partner may READ objects under the folder of a partner record
-- linked to their auth user; staff read/write everything. Files are served via
-- short-lived signed URLs (createSignedUrl) — the bucket stays private.
-- Run after 0009/0010. Idempotent.
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('partner-docs', 'partner-docs', false)
on conflict (id) do nothing;

drop policy if exists partner_docs_read on storage.objects;
create policy partner_docs_read on storage.objects
  for select using (
    bucket_id = 'partner-docs' and (
      public.is_staff()
      or (storage.foldername(name))[1] in (
        select id::text from public.partners where auth_user_id = auth.uid()
      )
    )
  );

drop policy if exists partner_docs_insert on storage.objects;
create policy partner_docs_insert on storage.objects
  for insert with check (bucket_id = 'partner-docs' and public.is_staff());

drop policy if exists partner_docs_update on storage.objects;
create policy partner_docs_update on storage.objects
  for update using (bucket_id = 'partner-docs' and public.is_staff());

drop policy if exists partner_docs_delete on storage.objects;
create policy partner_docs_delete on storage.objects
  for delete using (bucket_id = 'partner-docs' and public.is_staff());
