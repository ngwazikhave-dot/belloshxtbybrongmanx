-- Development-only catalogue seed. Image paths are local neutral artwork, not customer photos.
insert into public.categories(name,slug,description,image_url,sort_order) values
('Clothing','clothing','First-grade clothing','/branding/category-clothing.svg',1),
('Shoes','shoes','Formal and casual shoes','/branding/category-shoes.svg',2),
('iPhones','iphones','Pre-owned iPhones','/branding/category-iphones.svg',3),
('Accessories','accessories','Everyday finishing pieces','/branding/category-accessories.svg',4)
on conflict(slug) do update set name=excluded.name, description=excluded.description, image_url=excluded.image_url;

insert into public.products(name,slug,description,category_id,price,original_price,condition,stock_quantity,featured,is_new_arrival,is_best_seller,popularity_rank,is_active,specifications,measurements)
select 'Washed denim jacket','washed-denim-jacket','Relaxed denim with light cuff wear. Medium weight, clean seams, no repairs.',id,28000,34000,'very_good',0,true,true,false,8,true,'{}'::jsonb,'{"chest":"58 cm","length":"66 cm","shoulder":"48 cm"}'
from public.categories where slug='clothing' on conflict(slug) do nothing;

insert into public.products(name,slug,description,category_id,price,original_price,condition,stock_quantity,featured,is_new_arrival,is_best_seller,popularity_rank,is_active,specifications)
select 'Leather loafers','leather-loafers','Polished pair with a small vamp crease. Soles have light wear, no cracks.',id,45000,52000,'excellent',0,true,false,true,10,true,'{}'::jsonb
from public.categories where slug='shoes' on conflict(slug) do nothing;

insert into public.products(name,slug,description,category_id,price,original_price,condition,stock_quantity,featured,is_new_arrival,is_best_seller,popularity_rank,is_active,specifications)
select 'iPhone 12 · 128GB','iphone-12-128gb','Blue model with a faint lower-edge scuff. Battery health checked on arrival.',id,480000,null,'very_good',1,true,true,true,10,true,
'{"model":"iPhone 12","storage":"128GB","battery_health":"86%","colour":"Blue","network_status":"Not stated","physical_condition":"Faint lower-edge scuff","included_accessories":"Charging cable","disclosed_defects":"Faint lower-edge scuff"}'::jsonb
from public.categories where slug='iphones' on conflict(slug) do nothing;

insert into public.products(name,slug,description,category_id,price,condition,stock_quantity,is_new_arrival,popularity_rank,is_active)
select 'Woven market tote','woven-market-tote','Soft structured tote with no visible defects. Roomy enough for a laptop.',id,18000,'excellent',3,true,6,true
from public.categories where slug='accessories' on conflict(slug) do nothing;

insert into public.products(name,slug,description,category_id,price,original_price,condition,stock_quantity,featured,is_new_arrival,is_active,specifications,measurements)
select 'Wool-blend overcoat','wool-blend-overcoat','Charcoal wool blend, warm and fully lined. Minor pilling under the arms.',id,65000,78000,'very_good',0,true,true,true,'{}'::jsonb,'{"chest":"60 cm","length":"98 cm","shoulder":"49 cm"}'
from public.categories where slug='clothing' on conflict(slug) do nothing;

insert into public.products(name,slug,description,category_id,price,condition,stock_quantity,is_best_seller,popularity_rank,is_active,measurements)
select 'Straight-leg chinos','straight-leg-chinos','Cotton twill chinos, stone colour. Small mark inside the hem, not visible when worn.',id,22000,'good',0,true,7,true,'{"waist":"84 cm","inseam":"79 cm"}'
from public.categories where slug='clothing' on conflict(slug) do nothing;

insert into public.products(name,slug,description,category_id,price,condition,stock_quantity,featured,is_new_arrival,popularity_rank,is_active)
select 'Canvas high-tops','canvas-high-tops','Off-white canvas, rubber toe cap. Insoles replaced, uppers clean.',id,19000,'good',0,true,true,5,true
from public.categories where slug='shoes' on conflict(slug) do nothing;

insert into public.products(name,slug,description,category_id,price,condition,stock_quantity,is_best_seller,popularity_rank,is_active)
select 'Formal oxford shoes','formal-oxford-shoes','Black leather oxfords, lightly worn. Heel blocks solid, laces included.',id,38000,'very_good',0,true,9,true
from public.categories where slug='shoes' on conflict(slug) do nothing;

insert into public.products(name,slug,description,category_id,price,original_price,condition,stock_quantity,is_new_arrival,popularity_rank,is_active,specifications)
select 'iPhone 11 · 64GB','iphone-11-64gb','White iPhone 11 with honest wear. Screen shows light scratches under direct light.',id,320000,380000,'good',1,false,6,true,
'{"model":"iPhone 11","storage":"64GB","battery_health":"79%","colour":"White","network_status":"Not stated","physical_condition":"Light scratches on screen","included_accessories":"Not stated","disclosed_defects":"Light screen scratches"}'::jsonb
from public.categories where slug='iphones' on conflict(slug) do nothing;

insert into public.products(name,slug,description,category_id,price,condition,stock_quantity,popularity_rank,is_active)
select 'Brass cuff bracelet','brass-cuff-bracelet','Solid brass cuff with a soft patina. Adjustable, no dents.',id,9000,'first_grade',2,4,true
from public.categories where slug='accessories' on conflict(slug) do nothing;

-- Photos: local neutral artwork, one per product during UI development.
insert into public.product_images(product_id,image_url,alt,display_order)
select p.id, v.image_url, p.name, 1 from public.products p
join (values
 ('washed-denim-jacket','/branding/product-denim.svg'),
 ('wool-blend-overcoat','/branding/product-denim.svg'),
 ('straight-leg-chinos','/branding/product-denim.svg'),
 ('leather-loafers','/branding/product-loafer.svg'),
 ('canvas-high-tops','/branding/product-loafer.svg'),
 ('formal-oxford-shoes','/branding/product-loafer.svg'),
 ('iphone-12-128gb','/branding/product-phone.svg'),
 ('iphone-11-64gb','/branding/product-phone.svg'),
 ('woven-market-tote','/branding/product-tote.svg'),
 ('brass-cuff-bracelet','/branding/product-tote.svg')
) as v(slug,image_url) on v.slug = p.slug
where not exists (select 1 from public.product_images pi where pi.product_id = p.id);

-- Variants for clothing and shoes.
insert into public.product_variants(product_id,size,colour,stock_quantity,sort_order)
select p.id, v.size, v.colour, v.stock, v.sort_order from public.products p
join (values
 ('washed-denim-jacket','M','Indigo',1,1),
 ('washed-denim-jacket','L','Indigo',1,2),
 ('wool-blend-overcoat','M','Charcoal',1,1),
 ('wool-blend-overcoat','L','Charcoal',0,2),
 ('straight-leg-chinos','32','Stone',1,1),
 ('straight-leg-chinos','34','Stone',1,2),
 ('leather-loafers','42','Black',1,1),
 ('leather-loafers','43','Black',1,2),
 ('canvas-high-tops','40','Off-white',1,1),
 ('canvas-high-tops','41','Off-white',1,2),
 ('canvas-high-tops','42','Off-white',1,3),
 ('formal-oxford-shoes','43','Black',1,1)
) as v(slug,size,colour,stock,sort_order) on v.slug = p.slug
where not exists (select 1 from public.product_variants pv where pv.product_id = p.id);

update public.store_settings set
  store_name = 'Bello Shit by Brongman',
  store_description = 'Discover carefully selected first-grade thrift fashion, premium footwear and iPhones at prices worth shopping for.',
  tagline = 'First Grade. Best Finds. Better Prices.',
  delivery_mode = 'quote'
where id = true;
