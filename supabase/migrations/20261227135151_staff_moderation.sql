-- Staff review: who may moderate, and who decided what on names and messages.
--
-- Staff accounts live in Supabase Auth; a row here is what makes an account
-- staff. The server checks it on every staff read and action, so removing the
-- row takes effect at once. Same access model as the toy tables: server only,
-- RLS on, no public grants.
-- Rollback: supabase/rollbacks/20261227135151_staff_moderation.sql

create type public.staff_role as enum ('moderator');

create table public.staff_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.staff_role not null default 'moderator',
  created_at timestamptz not null default now()
);

alter table public.staff_members enable row level security;
revoke all on public.staff_members from anon, authenticated;

alter table public.toy_logs
  add column reviewed_by uuid references auth.users (id) on delete set null,
  add column reviewed_at timestamptz,
  add column reject_reason text check (char_length(reject_reason) between 1 and 200);

alter table public.messages
  add column reviewed_by uuid references auth.users (id) on delete set null,
  add column reviewed_at timestamptz,
  add column reject_reason text check (char_length(reject_reason) between 1 and 200);

-- The queue: what still needs a decision, oldest first.
create index toy_logs_pending_idx on public.toy_logs (logged_at, id) where status = 'pending';
create index messages_pending_idx on public.messages (created_at, id) where status = 'pending';
