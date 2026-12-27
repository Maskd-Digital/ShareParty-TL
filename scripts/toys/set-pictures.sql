-- Points each product at its illustration in public/images/toys. Run it after
-- the site with those files is deployed, or the toy pages show broken images.
-- The drawings stand in for the real puzzle artwork until the client sends it.
update public.toy_types as t
set image_path = v.image_path, image_alt = v.image_alt
from (values
  ('SP-JIG-016-001', '/images/toys/sp-jig-016-001.svg',
   'Illustration of a 16-piece wooden jigsaw showing a fox, an owl and a hedgehog under an oak tree'),
  ('SP-JIG-030-001', '/images/toys/sp-jig-030-001.svg',
   'Illustration of a 30-piece wooden jigsaw showing boats, a crane and a lighthouse with a long ladder'),
  ('SP-JIG-048-001', '/images/toys/sp-jig-048-001.svg',
   'Illustration of a 48-piece wooden jigsaw showing a hot-air balloon over a flower meadow'),
  ('SP-JIG-100-001', '/images/toys/sp-jig-100-001.svg',
   'Illustration of a 100-piece wooden jigsaw showing a hill town under the moon and stars'),
  ('SP-CUB-009-001', '/images/toys/sp-cub-009-001.svg',
   'Illustration of a 9-cube wooden puzzle showing a whale, with one cube turned to a star')
) as v (sku, image_path, image_alt)
where t.sku = v.sku;
