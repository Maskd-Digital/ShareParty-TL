-- Reverses supabase/migrations/20261227072115_toy_unique_ids.sql.
-- Deletes every imported unit with its logs and messages, because their IDs
-- can't be stored in the old format: export first if families have logged toys.

begin;

delete from public.toys where unit_no is not null;
delete from public.toy_types t
where t.barcode is not null
  and not exists (select 1 from public.toys where type_id = t.id);

create index toys_type_id_idx on public.toys (type_id);
alter table public.toys
  drop constraint toys_type_unit_key,
  drop column unit_no,
  drop constraint toys_toy_id_check;
update public.toys set toy_id = 'SP-JIG-016-001' where toy_id = 'TESTA2';
update public.toys set toy_id = 'SP-JIG-030-001' where toy_id = 'TESTB2';
alter table public.toys
  add constraint toys_toy_id_check check (toy_id ~ '^SP-[A-Z]{3}-[0-9]{3}-[0-9]{3}$');

alter table public.toy_types
  alter column age_min set not null,
  drop column barcode,
  drop constraint toy_types_sku_check;
update public.toy_types set sku = left(sku, 10);
alter table public.toy_types rename constraint toy_types_sku_key to toy_types_id_prefix_key;
alter table public.toy_types rename column sku to id_prefix;
alter table public.toy_types
  add constraint toy_types_id_prefix_check check (id_prefix ~ '^SP-[A-Z]{3}-[0-9]{3}$');

commit;
