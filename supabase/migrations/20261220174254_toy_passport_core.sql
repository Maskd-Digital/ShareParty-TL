-- Toy passport core: toy types, toy units (one per lid sticker) and the
-- families who logged each toy.
--
-- Access model: the site's server is the only reader and writer, using the
-- secret key (service_role). RLS is on with no policies, and the anon and
-- authenticated roles get no grants, so the public publishable key can
-- reach none of this. Rollback: supabase/rollbacks/20261220174254_toy_passport_core.sql

create type public.toy_kind as enum ('jigsaw', 'cubes');

-- Staff review state, shared later by messages.
create type public.review_status as enum ('pending', 'approved', 'rejected');

-- One row per product on the assortment sheet, e.g. SP-JIG-016.
create table public.toy_types (
  id bigint generated always as identity primary key,
  id_prefix text not null unique check (id_prefix ~ '^SP-[A-Z]{3}-[0-9]{3}$'),
  name text not null check (char_length(name) between 1 and 80),
  kind public.toy_kind not null,
  pieces smallint not null check (pieces > 0),
  age_min smallint not null check (age_min between 0 and 18),
  story text not null default '' check (char_length(story) <= 600),
  image_path text,
  image_alt text check (image_path is null or image_alt is not null),
  created_at timestamptz not null default now()
);

-- One row per physical toy. toy_id is printed on the sticker and proves the
-- family has the toy; qr_code is the public code in the QR link.
create table public.toys (
  id bigint generated always as identity primary key,
  type_id bigint not null references public.toy_types (id),
  toy_id text not null unique check (toy_id ~ '^SP-[A-Z]{3}-[0-9]{3}-[0-9]{3}$'),
  qr_code text not null unique check (qr_code ~ '^[a-z0-9]{4,16}$'),
  created_at timestamptz not null default now()
);

create index toys_type_id_idx on public.toys (type_id);

-- A family that logged a toy. First name and town only (town optional),
-- hidden from public pages until staff approve it.
create table public.toy_logs (
  id bigint generated always as identity primary key,
  toy_id bigint not null references public.toys (id) on delete cascade,
  first_name text not null check (char_length(first_name) between 1 and 30),
  town text check (char_length(town) between 1 and 40),
  status public.review_status not null default 'pending',
  logged_at timestamptz not null default now()
);

-- The toy page lists a toy's approved logs, oldest first.
create index toy_logs_toy_status_logged_idx on public.toy_logs (toy_id, status, logged_at);

alter table public.toy_types enable row level security;
alter table public.toys enable row level security;
alter table public.toy_logs enable row level security;

revoke all on public.toy_types, public.toys, public.toy_logs from anon, authenticated;

-- Logs a family against a toy, but only if the Toy ID matches the toy in the
-- QR link. Returns the family's place on the toy's journey (counting logs
-- still waiting for review), or null when the ID doesn't match.
-- The row lock keeps two families logging at once from sharing a place.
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
