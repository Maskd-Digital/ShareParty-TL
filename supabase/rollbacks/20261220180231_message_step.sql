-- Reverses supabase/migrations/20261220180231_message_step.sql.
-- Deletes every message: run only on a database you mean to reset.

drop function if exists public.post_message_with_toy_id(text, text, text, text, text);
drop function if exists public.post_message_with_pass(text, bigint, text, text);
drop function if exists public.message_pass(text, bigint, text);
drop function if exists public.log_toy(text, text, text, text, text);
drop table if exists public.messages;
drop type if exists public.message_kind;

alter table public.toy_logs
  drop column if exists message_token_expires_at,
  drop column if exists message_token_hash;

-- Restore log_toy as the core migration created it.
create function public.log_toy(
  p_qr_code text,
  p_toy_id text,
  p_first_name text,
  p_town text
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_toy bigint;
  v_place integer;
begin
  select id into v_toy
  from public.toys
  where qr_code = p_qr_code and toy_id = p_toy_id
  for update;

  if v_toy is null then
    return null;
  end if;

  insert into public.toy_logs (toy_id, first_name, town)
  values (v_toy, p_first_name, nullif(p_town, ''));

  select count(*) into v_place
  from public.toy_logs
  where toy_id = v_toy and status <> 'rejected';

  return v_place;
end;
$$;

revoke execute on function public.log_toy(text, text, text, text) from public, anon, authenticated;
grant execute on function public.log_toy(text, text, text, text) to service_role;
