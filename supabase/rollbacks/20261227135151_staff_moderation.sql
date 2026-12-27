-- Reverses supabase/migrations/20261227135151_staff_moderation.sql.
-- Forgets who is staff and who reviewed what; the decisions themselves stay.

drop index if exists public.messages_pending_idx;
drop index if exists public.toy_logs_pending_idx;

alter table public.messages
  drop column if exists reject_reason,
  drop column if exists reviewed_at,
  drop column if exists reviewed_by;

alter table public.toy_logs
  drop column if exists reject_reason,
  drop column if exists reviewed_at,
  drop column if exists reviewed_by;

drop table if exists public.staff_members;
drop type if exists public.staff_role;
