-- Toy IDs are now the unique ID printed for each unit (e.g. K7M4XP), not the
-- SKU. The SKU and barcode belong to the product; every unit of it has its
-- own unique ID and unit number. The unit list itself is loaded separately
-- (scripts/toys/build-import.mjs), so no real Toy ID is kept in git.
-- Rollback: supabase/rollbacks/20261227072115_toy_unique_ids.sql

-- Products: the full SKU replaces the prefix, since two products can share a
-- line and piece count (SP-JIG-016-001, SP-JIG-016-002).
alter table public.toy_types drop constraint toy_types_id_prefix_check;
alter table public.toy_types rename column id_prefix to sku;
alter table public.toy_types rename constraint toy_types_id_prefix_key to toy_types_sku_key;
update public.toy_types set sku = sku || '-001';
alter table public.toy_types
  add constraint toy_types_sku_check check (sku ~ '^SP-[A-Z]{3}-[0-9]{3}-[0-9]{3}$'),
  add column barcode text unique check (barcode ~ '^[0-9]{13}$'),
  -- Unknown until the client confirms it; the site then leaves the age out.
  alter column age_min drop not null;

-- Units: six letters and digits, without the look-alikes 0, 1, I, L and O.
alter table public.toys drop constraint toys_toy_id_check;

-- The two sample toys keep their logs and messages under made-up IDs that
-- are not on the unit list. Any other old-style ID fails the check below.
update public.toys set toy_id = 'TESTA2' where qr_code = 'k7m2xq' and toy_id = 'SP-JIG-016-001';
update public.toys set toy_id = 'TESTB2' where qr_code = 'p4d9wn' and toy_id = 'SP-JIG-030-001';

alter table public.toys
  add constraint toys_toy_id_check check (toy_id ~ '^[2-9A-HJKMNP-Z]{6}$'),
  -- Position on the unit list; null for sample toys.
  add column unit_no integer check (unit_no > 0),
  add constraint toys_type_unit_key unique (type_id, unit_no);

-- Covered by the unique index on (type_id, unit_no).
drop index public.toys_type_id_idx;
