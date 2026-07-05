-- Local development seed — runs automatically after migrations on
-- `supabase start` / `supabase db reset`.
--
-- Recent Supabase ships a "secure by default" grant setup where new tables in
-- the public schema only receive Dxtm (TRUNCATE/REFERENCES/TRIGGER/MAINTAIN)
-- for the anon / authenticated / service_role roles — NOT the SELECT/INSERT/
-- UPDATE/DELETE that the app (and RLS policies) rely on. Hosted projects have
-- historically applied these DML grants automatically; this file reproduces
-- that behavior for the local stack so the app works end to end.
--
-- This file is NOT applied to remote projects by `supabase db push` (only
-- migrations are), so it is safe local-only tooling.

grant select, insert, update, delete on all tables in schema public
  to anon, authenticated, service_role;
grant usage, select on all sequences in schema public
  to anon, authenticated, service_role;

alter default privileges in schema public
  grant select, insert, update, delete on tables
  to anon, authenticated, service_role;
alter default privileges in schema public
  grant usage, select on sequences
  to anon, authenticated, service_role;
