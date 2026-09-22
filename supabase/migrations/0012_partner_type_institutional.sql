-- ============================================================================
-- Add 'institutional' to the partner_type enum. The app's partner types are
-- capital | institutional | investor (0009 shipped capital|development|investor
-- before the rename). Run this ON ITS OWN and let it commit BEFORE any seed that
-- inserts an 'institutional' partner — Postgres can't use a new enum value in
-- the same transaction that adds it. Idempotent. ('development' is left in place,
-- unused.)
-- ============================================================================

alter type partner_type add value if not exists 'institutional';
