-- Message step: written messages for the next family, held for staff review.
--
-- A successful log now issues a one-time message pass: a random token whose
-- SHA-256 hash is stored on the log for 24 hours. The browser keeps the token
-- in an httpOnly cookie, so the family can post without typing the Toy ID
-- again. Families on another phone, or after a day, post with the Toy ID.
-- Same access model as the core tables: server only, RLS on, no public grants.
-- Rollback: supabase/rollbacks/20261220180231_message_step.sql

alter table public.toy_logs
  add column message_token_hash text,
  add column message_token_expires_at timestamptz;

-- Written only for now; voice is still to be confirmed with the client.
create type public.message_kind as enum ('written');

create table public.messages (
  id bigint generated always as identity primary key,
  toy_id bigint not null references public.toys (id) on delete cascade,
  -- Set when posted with the log's pass: one message per log.
  log_id bigint unique references public.toy_logs (id) on delete set null,
  kind public.message_kind not null default 'written',
  first_name text not null check (char_length(first_name) between 1 and 30),
  town text check (char_length(town) between 1 and 40),
  body text not null check (char_length(body) between 1 and 280),
  status public.review_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- The toy page shows a toy's newest approved messages.
create index messages_toy_status_created_idx on public.messages (toy_id, status, created_at desc);

alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;

-- log_toy now also stores the message pass and returns the new log's id.
drop function public.log_toy(text, text, text, text);

create function public.log_toy(
  p_qr_code text,
  p_toy_id text,
  p_first_name text,
  p_town text,
  p_token_hash text
)
returns table (place integer, log_id bigint)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_toy bigint;
  v_log bigint;
begin
  select id into v_toy
  from public.toys
  where qr_code = p_qr_code and toy_id = p_toy_id
  for update;

  if v_toy is null then
    return;
  end if;

  insert into public.toy_logs (toy_id, first_name, town, message_token_hash, message_token_expires_at)
  values (v_toy, p_first_name, nullif(p_town, ''), p_token_hash, now() + interval '24 hours')
  returning id into v_log;

  return query
    select count(*)::integer, v_log
    from public.toy_logs
    where toy_id = v_toy and status <> 'rejected';
end;
$$;

-- Who a valid, unused pass belongs to, or no row.
create function public.message_pass(p_qr_code text, p_log_id bigint, p_token_hash text)
returns table (first_name text, town text)
language sql
stable
security invoker
set search_path = ''
as $$
  select l.first_name, l.town
  from public.toy_logs l
  join public.toys t on t.id = l.toy_id
  where t.qr_code = p_qr_code
    and l.id = p_log_id
    and l.message_token_hash = p_token_hash
    and l.message_token_expires_at > now()
    and l.status <> 'rejected';
$$;

-- Posts a message with the log's pass, then spends the pass.
-- False when the pass is wrong, expired or already used.
create function public.post_message_with_pass(
  p_qr_code text,
  p_log_id bigint,
  p_token_hash text,
  p_body text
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

  insert into public.messages (toy_id, log_id, first_name, town, body)
  values (v_log.toy_id, v_log.id, v_log.first_name, v_log.town, p_body);

  update public.toy_logs
  set message_token_hash = null, message_token_expires_at = null
  where id = v_log.id;

  return true;
end;
$$;

-- Posts a message when the Toy ID matches the toy in the link.
-- False when it doesn't.
create function public.post_message_with_toy_id(
  p_qr_code text,
  p_toy_id text,
  p_first_name text,
  p_town text,
  p_body text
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

  insert into public.messages (toy_id, first_name, town, body)
  values (v_toy, p_first_name, nullif(p_town, ''), p_body);

  return true;
end;
$$;

revoke execute on function public.log_toy(text, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.message_pass(text, bigint, text) from public, anon, authenticated;
revoke execute on function public.post_message_with_pass(text, bigint, text, text) from public, anon, authenticated;
revoke execute on function public.post_message_with_toy_id(text, text, text, text, text) from public, anon, authenticated;

grant execute on function public.log_toy(text, text, text, text, text) to service_role;
grant execute on function public.message_pass(text, bigint, text) to service_role;
grant execute on function public.post_message_with_pass(text, bigint, text, text) to service_role;
grant execute on function public.post_message_with_toy_id(text, text, text, text, text) to service_role;
