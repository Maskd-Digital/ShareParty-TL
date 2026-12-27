-- Reverses supabase/migrations/20261227135152_voice_message_kind.sql.
-- Run the voice_messages rollback first: it deletes the voice notes. Postgres
-- can't drop an enum value, so the type is rebuilt without it.

begin;

alter type public.message_kind rename to message_kind_old;
create type public.message_kind as enum ('written');

alter table public.messages
  alter column kind drop default,
  alter column kind type public.message_kind using kind::text::public.message_kind,
  alter column kind set default 'written';

drop type public.message_kind_old;

commit;
