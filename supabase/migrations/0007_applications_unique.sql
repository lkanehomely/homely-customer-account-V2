-- Prevent duplicate applications for the same customer × home. Without this,
-- a double-submit or race could insert two rows for one (profile_id, home_id),
-- which then breaks hasApplied()/the detail UI. Lets applyForHome() upsert on
-- this pair. home_id stays nullable (null = own-home): NULLs are distinct in a
-- unique index, so a customer can still have several own-home applications.
-- Run after 0001–0006. Idempotent.
create unique index if not exists applications_profile_home_uidx
  on public.applications (profile_id, home_id);
