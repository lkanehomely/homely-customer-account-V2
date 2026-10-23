-- ============================================================================
-- Let partner TEAM MEMBERS download data-room files (go-live blocker B3).
--
-- Problem: table RLS (0021/0023) lets any member of a partner SEE partner_documents
-- rows via my_partner_ids(), and the UI shows a Download button. But the STORAGE
-- read policy from 0011 (partner_docs_read) only ever granted the PRIMARY owner
-- (partners.auth_user_id = auth.uid()) or staff. So an invited accountant/solicitor
-- sees the file listed but createSignedUrl is denied → "Unavailable". This directly
-- breaks the accountant/legal use-case the partner Account page advertises.
--
-- Fix: widen the storage SELECT policy to every partner_id the caller can access
-- via my_partner_ids() (primary OR active member), matching the table RLS. The
-- path convention is partner-docs/<partner_id>/..., so we match folder [1].
-- Owner-only vs tenant-only sub-paths (0014) are unaffected.
--
-- Idempotent. Run after 0023/0024 (my_partner_ids must exist). Insert/update/
-- delete stay staff-only, unchanged.
-- ============================================================================

drop policy if exists partner_docs_read on storage.objects;
create policy partner_docs_read on storage.objects
  for select using (
    bucket_id = 'partner-docs' and (
      public.is_staff()
      or (storage.foldername(name))[1] in (
        select mpid::text from public.my_partner_ids() as mpid
      )
    )
  );
