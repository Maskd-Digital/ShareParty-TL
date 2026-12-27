-- Sample toys for local development (supabase db reset runs this).
-- Never run against production.

insert into public.toy_types (sku, name, kind, pieces, age_min, story) values
  ('SP-JIG-016-001', 'Forest Friends', 'jigsaw', 16, 3,
   'A wooden jigsaw of a fox, an owl and a hedgehog under the old oak. It has been built on living-room floors in three homes, and it is ready for its next family.'),
  ('SP-JIG-030-001', 'Busy Harbour', 'jigsaw', 30, 4,
   'Boats, cranes and a lighthouse keeper with a very long ladder. This puzzle is just starting its journey.');

-- A toy that has travelled (/toy/k7m2xq) and one waiting for its first family (/toy/p4d9wn).
insert into public.toys (type_id, toy_id, qr_code)
select id, 'TESTA2', 'k7m2xq' from public.toy_types where sku = 'SP-JIG-016-001'
union all
select id, 'TESTB2', 'p4d9wn' from public.toy_types where sku = 'SP-JIG-030-001';

insert into public.toy_logs (toy_id, first_name, town, status, logged_at)
select t.id, l.first_name, l.town, 'approved', l.logged_at
from public.toys t
cross join (values
  ('Amaya', 'Colombo', timestamptz '2026-08-14'),
  ('Ravi', 'Kandy', timestamptz '2026-10-02'),
  ('Hana', 'Galle', timestamptz '2026-11-19')
) as l (first_name, town, logged_at)
where t.qr_code = 'k7m2xq';
