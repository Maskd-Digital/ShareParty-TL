-- Reverses supabase/migrations/20261220174254_toy_passport_core.sql.
-- Deletes every toy and log: run only on a database you mean to reset.

drop function if exists public.log_toy(text, text, text, text);
drop table if exists public.toy_logs;
drop table if exists public.toys;
drop table if exists public.toy_types;
drop type if exists public.review_status;
drop type if exists public.toy_kind;
