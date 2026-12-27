-- Voice notes: the client confirmed audio. On its own because Postgres can't
-- use a new enum value in the transaction that adds it.
-- Rollback: supabase/rollbacks/20261227135152_voice_message_kind.sql

alter type public.message_kind add value if not exists 'voice';
