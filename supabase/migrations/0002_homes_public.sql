-- ============================================================================
-- Homes as the shared, public source of truth for listings.
-- Run after 0001. Idempotent (safe to re-run).
--
-- 0001 made homes readable only by signed-in users (fine for the account).
-- Listings are public content and the marketing website (logged-out visitors)
-- must read them too, so we relax READ to anyone. WRITES stay staff-only.
-- ============================================================================

-- Public read on listings (account + website + logged-out visitors).
drop policy if exists homes_read on public.homes;
create policy homes_read on public.homes
  for select using (true);

drop policy if exists home_types_read on public.home_types;
create policy home_types_read on public.home_types
  for select using (true);

-- (homes_staff_write / home_types_staff_write from 0001 stay as-is.)

-- ── Public media bucket for property photos ──────────────────────────────────
-- (The `documents` bucket is deliberately private; property images are public.)
insert into storage.buckets (id, name, public)
values ('homes-media', 'homes-media', true)
on conflict (id) do nothing;

-- Public bucket → files are served publicly via their URL. RLS still governs
-- who can upload/change them: staff only.
drop policy if exists homes_media_public_read on storage.objects;
create policy homes_media_public_read on storage.objects
  for select using (bucket_id = 'homes-media');

drop policy if exists homes_media_staff_write on storage.objects;
create policy homes_media_staff_write on storage.objects
  for insert with check (bucket_id = 'homes-media' and public.is_staff());

drop policy if exists homes_media_staff_update on storage.objects;
create policy homes_media_staff_update on storage.objects
  for update using (bucket_id = 'homes-media' and public.is_staff());

drop policy if exists homes_media_staff_delete on storage.objects;
create policy homes_media_staff_delete on storage.objects
  for delete using (bucket_id = 'homes-media' and public.is_staff());
