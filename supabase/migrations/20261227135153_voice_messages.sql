-- Voice notes: a recording of up to 60 seconds instead of written words.
--
-- The recording sits in a private Storage bucket with no policies, so only
-- the server (secret key) can store or read it. Staff type a transcript while
-- reviewing, and a voice note can't be approved without one.
-- Rollback: supabase/rollbacks/20261227135153_voice_messages.sql

alter table public.messages
  alter column body drop not null,
  add column voice_path text unique check (voice_path ~ '^[a-z0-9]{4,16}/[0-9a-f-]{36}\.(m4a|webm)$'),
  add column voice_mime text check (voice_mime in ('audio/mp4', 'audio/webm')),
  add column voice_seconds smallint check (voice_seconds between 1 and 60),
  -- Loudness over the recording, 0 to 100, for the waveform drawing.
  add column voice_peaks smallint[] check (
    cardinality(voice_peaks) between 1 and 48
    and array_position(voice_peaks, null) is null
    and 0 <= all (voice_peaks)
    and 100 >= all (voice_peaks)
  ),
  add column transcript text check (char_length(transcript) between 1 and 1000),
  add constraint messages_kind_fields_check check (
    case kind
      when 'written' then
        body is not null
        and num_nonnulls(voice_path, voice_mime, voice_seconds, voice_peaks, transcript) = 0
      when 'voice' then
        body is null
        and num_nulls(voice_path, voice_mime, voice_seconds, voice_peaks) = 0
    end
  ),
  add constraint messages_voice_transcript_check check (
    kind <> 'voice' or status <> 'approved' or transcript is not null
  );

-- Posts a voice note with the log's pass, then spends the pass.
-- False when the pass is wrong, expired or already used.
create function public.post_voice_with_pass(
  p_qr_code text,
  p_log_id bigint,
  p_token_hash text,
  p_path text,
  p_mime text,
  p_seconds smallint,
  p_peaks smallint[]
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_log public.toy_logs%rowtype;
begin
  select l.* into v_log
  from public.toy_logs l
  join public.toys t on t.id = l.toy_id
  where t.qr_code = p_qr_code
    and l.id = p_log_id
    and l.message_token_hash = p_token_hash
    and l.message_token_expires_at > now()
    and l.status <> 'rejected'
  for update of l;

  if not found then
    return false;
  end if;

  insert into public.messages
    (toy_id, log_id, kind, first_name, town, voice_path, voice_mime, voice_seconds, voice_peaks)
  values
    (v_log.toy_id, v_log.id, 'voice', v_log.first_name, v_log.town, p_path, p_mime, p_seconds, p_peaks);

  update public.toy_logs
  set message_token_hash = null, message_token_expires_at = null
  where id = v_log.id;

  return true;
end;
$$;

-- Posts a voice note when the Toy ID matches the toy in the link.
-- False when it doesn't.
create function public.post_voice_with_toy_id(
  p_qr_code text,
  p_toy_id text,
  p_first_name text,
  p_town text,
  p_path text,
  p_mime text,
  p_seconds smallint,
  p_peaks smallint[]
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_toy bigint;
begin
  select id into v_toy
  from public.toys
  where qr_code = p_qr_code and toy_id = p_toy_id;

  if v_toy is null then
    return false;
  end if;

  insert into public.messages
    (toy_id, kind, first_name, town, voice_path, voice_mime, voice_seconds, voice_peaks)
  values
    (v_toy, 'voice', p_first_name, nullif(p_town, ''), p_path, p_mime, p_seconds, p_peaks);

  return true;
end;
$$;

revoke execute on function public.post_voice_with_pass(text, bigint, text, text, text, smallint, smallint[]) from public, anon, authenticated;
revoke execute on function public.post_voice_with_toy_id(text, text, text, text, text, text, smallint, smallint[]) from public, anon, authenticated;

grant execute on function public.post_voice_with_pass(text, bigint, text, text, text, smallint, smallint[]) to service_role;
grant execute on function public.post_voice_with_toy_id(text, text, text, text, text, text, smallint, smallint[]) to service_role;

-- 1.5 MB fits 60 seconds even when a browser ignores the requested bit rate.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice-notes', 'voice-notes', false, 1572864, array['audio/mp4', 'audio/webm'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
