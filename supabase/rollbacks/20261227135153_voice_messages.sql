-- Reverses supabase/migrations/20261227135153_voice_messages.sql.
-- Deletes every voice note: run only on a database you mean to reset.
-- Empty and delete the voice-notes bucket in the dashboard (or through the
-- Storage API) as well: SQL can't remove the recordings themselves.

drop function if exists public.post_voice_with_toy_id(text, text, text, text, text, text, smallint, smallint[]);
drop function if exists public.post_voice_with_pass(text, bigint, text, text, text, smallint, smallint[]);

delete from public.messages where kind = 'voice';

alter table public.messages
  drop constraint if exists messages_voice_transcript_check,
  drop constraint if exists messages_kind_fields_check,
  drop column if exists transcript,
  drop column if exists voice_peaks,
  drop column if exists voice_seconds,
  drop column if exists voice_mime,
  drop column if exists voice_path,
  alter column body set not null;
