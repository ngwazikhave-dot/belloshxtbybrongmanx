-- Bello Shit by Brongman: full schema setup for Supabase SQL Editor. 
-- Run this once on a fresh project. 
 
-- Bello Shit by Brongman, authoritative storefront schema.
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

create table public.categories (id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique check(slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'), description text, image_url text, sort_order integer not null default 0, is_active boolean not null default true, created_at timestamptz not null default now());
create table public.products (id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique check(slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'), description text not null default '', category_id uuid not null references public.categories(id) on delete restrict, price integer not null check(price >= 0), original_price integer check(original_price is null or original_price >= price), condition text not null check(condition in ('first_grade','excellent','very_good','good','fair')), verified_authentic boolean not null default false, specifications jsonb not null default '{}'::jsonb, measurements jsonb not null default '{}'::jsonb, stock_quantity integer not null default 0 check(stock_quantity >= 0), popularity_rank integer not null default 0, featured boolean not null default false, is_new_arrival boolean not null default false, is_best_seller boolean not null default false, is_active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.product_variants (id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade, size text, colour text, stock_quantity integer not null default 0 check(stock_quantity >= 0), price_override integer check(price_override is null or price_override >= 0), image_url text, is_active boolean not null default true, sort_order integer not null default 0);
create unique index product_variant_identity on public.product_variants(product_id, coalesce(size,''), coalesce(colour,''));
create table public.product_images (id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade, image_url text not null, alt text not null, display_order integer not null default 0, created_at timestamptz not null default now());
create table public.customers (id uuid primary key default gen_random_uuid(), full_name text not null, phone_e164 text not null unique, phone_local text not null, alternative_phone_e164 text, email text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.orders (id uuid primary key default gen_random_uuid(), order_number text not null unique, idempotency_key uuid not null unique, customer_id uuid not null references public.customers(id), delivery_address text not null, city text not null, latitude numeric(9,6), longitude numeric(9,6), google_maps_url text, customer_map_url text, delivery_instructions text, subtotal integer not null check(subtotal >= 0), delivery_fee integer, total integer not null check(total >= 0), status text not null default 'pending_confirmation' check(status in ('pending_confirmation','confirmed','processing','dispatched','delivered','completed','cancelled')), cancel_reason text check(cancel_reason is null or cancel_reason in ('out_of_stock','customer_cancelled','unable_to_deliver','not_as_described','duplicate','other')), internal_notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check((delivery_fee is null and total = subtotal) or (delivery_fee is not null and total = subtotal + delivery_fee)));
create table public.order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade, product_id uuid references public.products(id) on delete set null, variant_id uuid, product_name_snapshot text not null, product_image_snapshot text, unit_price integer not null check(unit_price >= 0), quantity integer not null check(quantity > 0), line_total integer not null check(line_total >= 0), selected_size text, selected_colour text, check(line_total = unit_price * quantity));
create table public.order_counters(year integer primary key, last_number integer not null default 0);
create table public.order_rate_limits(id uuid primary key default gen_random_uuid(), bucket text not null check(bucket in ('phone','ip')), bucket_key text not null, window_start timestamptz not null, hits integer not null default 0, unique(bucket,bucket_key,window_start));
create table public.admin_profiles(id uuid primary key default gen_random_uuid(), auth_user_id uuid not null unique references auth.users(id) on delete cascade, full_name text not null, role text not null check(role in ('owner','manager')), is_active boolean not null default true, created_at timestamptz not null default now());
create table public.store_settings(id boolean primary key default true check(id), store_name text not null default 'Bello Shit by Brongman', store_description text not null default '', tagline text not null default 'First Grade. Best Finds. Better Prices.', whatsapp_e164 text not null, logo_url text, instagram_url text, facebook_url text, tiktok_url text, currency_code text not null default 'MWK', delivery_mode text not null default 'quote' check(delivery_mode in ('quote','flat','free')), flat_delivery_fee integer check(flat_delivery_fee is null or flat_delivery_fee >= 0), banner_image_url text, banner_eyebrow text, banner_title text, banner_cta_label text, banner_href text, show_new_arrivals boolean not null default true, show_best_sellers boolean not null default true, show_iphones boolean not null default true, show_shoes boolean not null default true, show_clothing boolean not null default true, updated_at timestamptz not null default now(), check((delivery_mode <> 'flat') or flat_delivery_fee is not null));
insert into public.store_settings(id, whatsapp_e164) values(true, '+265994781386');
create index products_active_idx on public.products(is_active, created_at desc); create index products_category_idx on public.products(category_id); create index products_name_trgm_idx on public.products using gin(name gin_trgm_ops); create index orders_status_idx on public.orders(status, created_at desc); create index order_items_order_idx on public.order_items(order_id); create index variants_product_idx on public.product_variants(product_id);
create trigger products_updated before update on public.products for each row execute function public.set_updated_at(); create trigger customers_updated before update on public.customers for each row execute function public.set_updated_at(); create trigger orders_updated before update on public.orders for each row execute function public.set_updated_at(); create trigger settings_updated before update on public.store_settings for each row execute function public.set_updated_at();

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.admin_profiles where auth_user_id = auth.uid() and is_active) $$;
alter table public.categories enable row level security; alter table public.products enable row level security; alter table public.product_variants enable row level security; alter table public.product_images enable row level security; alter table public.customers enable row level security; alter table public.orders enable row level security; alter table public.order_items enable row level security; alter table public.order_counters enable row level security; alter table public.order_rate_limits enable row level security; alter table public.admin_profiles enable row level security; alter table public.store_settings enable row level security;
create policy categories_public_read on public.categories for select using(is_active or public.is_admin()); create policy products_public_read on public.products for select using(is_active or public.is_admin()); create policy variants_public_read on public.product_variants for select using(public.is_admin() or exists(select 1 from public.products p where p.id=product_id and p.is_active)); create policy images_public_read on public.product_images for select using(public.is_admin() or exists(select 1 from public.products p where p.id=product_id and p.is_active)); create policy settings_public_read on public.store_settings for select using(true);
create policy categories_admin_all on public.categories for all using(public.is_admin()) with check(public.is_admin()); create policy products_admin_all on public.products for all using(public.is_admin()) with check(public.is_admin()); create policy variants_admin_all on public.product_variants for all using(public.is_admin()) with check(public.is_admin()); create policy images_admin_all on public.product_images for all using(public.is_admin()) with check(public.is_admin()); create policy customers_admin_all on public.customers for all using(public.is_admin()) with check(public.is_admin()); create policy orders_admin_all on public.orders for all using(public.is_admin()) with check(public.is_admin()); create policy order_items_admin_all on public.order_items for all using(public.is_admin()) with check(public.is_admin()); create policy settings_admin_all on public.store_settings for all using(public.is_admin()) with check(public.is_admin()); create policy profiles_self_read on public.admin_profiles for select using(auth_user_id=auth.uid());
-- `catalogue` Storage bucket: public read. Server service-role uploads only after admin validation. Do not permit SVG uploads.
 
-- Transactional order creation. Called only by the server-side placeOrder action with the service role.
create or replace function public.place_order(payload jsonb, client_ip_hash text)
returns table(order_number text, whatsapp_e164 text)
language plpgsql security definer set search_path = public as $$
declare
  v_phone text := payload->>'phone_e164';
  v_window timestamptz := date_trunc('hour', now());
  v_customer uuid;
  v_number integer;
  v_year integer := extract(year from now() at time zone 'Africa/Blantyre');
  v_order uuid := gen_random_uuid();
  v_subtotal integer := 0;
  v_delivery integer;
  v_total integer;
  v_line jsonb;
  v_product record;
  v_variant record;
  v_qty integer;
  v_price integer;
  v_whatsapp text;
  v_mode text;
begin
  if exists(select 1 from public.orders where idempotency_key = (payload->>'idempotency_key')::uuid) then
    return query select o.order_number, s.whatsapp_e164 from public.orders o cross join public.store_settings s where o.idempotency_key = (payload->>'idempotency_key')::uuid;
    return;
  end if;

  insert into public.order_rate_limits(bucket,bucket_key,window_start,hits) values ('phone',v_phone,v_window,1)
  on conflict(bucket,bucket_key,window_start) do update set hits=public.order_rate_limits.hits+1;
  if (select hits from public.order_rate_limits where bucket='phone' and bucket_key=v_phone and window_start=v_window) > 5 then raise exception 'RATE_LIMIT'; end if;
  insert into public.order_rate_limits(bucket,bucket_key,window_start,hits) values ('ip',client_ip_hash,v_window,1)
  on conflict(bucket,bucket_key,window_start) do update set hits=public.order_rate_limits.hits+1;
  if (select hits from public.order_rate_limits where bucket='ip' and bucket_key=client_ip_hash and window_start=v_window) > 20 then raise exception 'RATE_LIMIT'; end if;

  if jsonb_array_length(coalesce(payload->'lines','[]'::jsonb)) = 0 then raise exception 'EMPTY_CART'; end if;
  for v_line in select * from jsonb_array_elements(payload->'lines') loop
    v_qty := (v_line->>'quantity')::integer;
    select p.*, c.name as category_name into v_product from public.products p join public.categories c on c.id=p.category_id where p.id=(v_line->>'product_id')::uuid and p.is_active;
    if not found then raise exception 'UNAVAILABLE'; end if;
    if v_line->>'variant_id' is not null then
      select * into v_variant from public.product_variants where id=(v_line->>'variant_id')::uuid and product_id=v_product.id and is_active for update;
      if not found or v_variant.stock_quantity < v_qty then raise exception 'UNAVAILABLE'; end if;
      v_price := coalesce(v_variant.price_override,v_product.price);
    else
      if exists(select 1 from public.product_variants where product_id=v_product.id) or v_product.stock_quantity < v_qty then raise exception 'UNAVAILABLE'; end if;
      v_price := v_product.price;
    end if;
    v_subtotal := v_subtotal + v_price*v_qty;
  end loop;

  select delivery_mode, flat_delivery_fee, whatsapp_e164 into v_mode,v_delivery,v_whatsapp from public.store_settings where id=true;
  if v_mode='quote' then v_delivery:=null; elsif v_mode='free' then v_delivery:=0; end if;
  v_total:=v_subtotal+coalesce(v_delivery,0);
  insert into public.customers(full_name,phone_e164,phone_local,alternative_phone_e164,email) values (payload->>'full_name',v_phone,payload->>'phone_local',nullif(payload->>'alternative_phone_e164',''),nullif(payload->>'email',''))
  on conflict(phone_e164) do update set full_name=excluded.full_name, phone_local=excluded.phone_local, alternative_phone_e164=coalesce(excluded.alternative_phone_e164,customers.alternative_phone_e164), email=coalesce(excluded.email,customers.email) returning id into v_customer;
  insert into public.order_counters(year,last_number) values(v_year,1) on conflict(year) do update set last_number=public.order_counters.last_number+1 returning last_number into v_number;
  insert into public.orders(id,order_number,idempotency_key,customer_id,delivery_address,city,latitude,longitude,google_maps_url,customer_map_url,delivery_instructions,subtotal,delivery_fee,total,status)
  values(v_order,format('BSB-%s-%s',v_year,lpad(v_number::text,4,'0')),(payload->>'idempotency_key')::uuid,v_customer,payload->>'delivery_address',payload->>'city',nullif(payload->>'latitude','')::numeric,nullif(payload->>'longitude','')::numeric,nullif(payload->>'google_maps_url',''),nullif(payload->>'customer_map_url',''),nullif(payload->>'delivery_instructions',''),v_subtotal,v_delivery,v_total,'pending_confirmation');
  for v_line in select * from jsonb_array_elements(payload->'lines') loop
    select * into v_product from public.products where id=(v_line->>'product_id')::uuid;
    v_qty:=(v_line->>'quantity')::integer; v_price:=v_product.price;
    if v_line->>'variant_id' is not null then select * into v_variant from public.product_variants where id=(v_line->>'variant_id')::uuid; v_price:=coalesce(v_variant.price_override,v_product.price); end if;
    insert into public.order_items(order_id,product_id,variant_id,product_name_snapshot,product_image_snapshot,unit_price,quantity,line_total,selected_size,selected_colour)
    values(v_order,v_product.id,nullif(v_line->>'variant_id','')::uuid,v_product.name,(select image_url from public.product_images where product_id=v_product.id order by display_order limit 1),v_price,v_qty,v_price*v_qty,case when v_line->>'variant_id' is null then null else v_variant.size end,case when v_line->>'variant_id' is null then null else v_variant.colour end);
  end loop;
  return query select format('BSB-%s-%s',v_year,lpad(v_number::text,4,'0')),v_whatsapp;
end $$;
revoke all on function public.place_order(jsonb,text) from public;
 
-- Order operations, storage, and a hardened transactional place_order.
-- Run after 20261122190000_order_functions.sql.

-- ---------------------------------------------------------------------------
-- Storage bucket: public read, writes only through the service role.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalogue', 'catalogue', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists catalogue_public_read on storage.objects;
create policy catalogue_public_read on storage.objects
  for select using (bucket_id = 'catalogue');

-- ---------------------------------------------------------------------------
-- Legal transitions and stock effects. Stock moves only on confirmation and
-- is restored when a confirmed-or-later order is cancelled.
-- ---------------------------------------------------------------------------
create or replace function public.transition_order(
  p_order_id uuid,
  p_status text,
  p_reason text default null,
  p_note text default null
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_order public.orders%rowtype;
  v_allowed boolean := false;
  v_item record;
  v_stock integer;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;

  v_allowed := case v_order.status
    when 'pending_confirmation' then p_status in ('confirmed','cancelled')
    when 'confirmed' then p_status in ('processing','cancelled')
    when 'processing' then p_status in ('dispatched','cancelled')
    when 'dispatched' then p_status in ('delivered','cancelled')
    when 'delivered' then p_status in ('completed')
    else false
  end;
  if not v_allowed then raise exception 'INVALID_TRANSITION'; end if;

  if p_status = 'cancelled' then
    if p_reason is null or p_reason not in ('out_of_stock','customer_cancelled','unable_to_deliver','not_as_described','duplicate','other') then
      raise exception 'REASON_REQUIRED';
    end if;
    if p_reason = 'other' and coalesce(trim(p_note), '') = '' then
      raise exception 'NOTE_REQUIRED';
    end if;
  end if;

  if p_status = 'confirmed' then
    for v_item in select * from public.order_items where order_id = p_order_id order by id loop
      if v_item.variant_id is not null then
        select stock_quantity into v_stock from public.product_variants where id = v_item.variant_id for update;
        if found then
          if v_stock < v_item.quantity then raise exception 'INSUFFICIENT_STOCK'; end if;
          update public.product_variants set stock_quantity = stock_quantity - v_item.quantity where id = v_item.variant_id;
        end if;
      elsif v_item.product_id is not null then
        select stock_quantity into v_stock from public.products where id = v_item.product_id for update;
        if found then
          if v_stock < v_item.quantity then raise exception 'INSUFFICIENT_STOCK'; end if;
          update public.products set stock_quantity = stock_quantity - v_item.quantity where id = v_item.product_id;
        end if;
      end if;
    end loop;
  elsif p_status = 'cancelled' and v_order.status in ('confirmed','processing','dispatched','delivered') then
    for v_item in select * from public.order_items where order_id = p_order_id order by id loop
      if v_item.variant_id is not null then
        update public.product_variants set stock_quantity = stock_quantity + v_item.quantity where id = v_item.variant_id;
      elsif v_item.product_id is not null then
        update public.products set stock_quantity = stock_quantity + v_item.quantity where id = v_item.product_id;
      end if;
    end loop;
  end if;

  update public.orders
    set status = p_status,
        cancel_reason = case when p_status = 'cancelled' then p_reason else null end,
        internal_notes = coalesce(nullif(trim(p_note), ''), internal_notes)
  where id = p_order_id;

  return p_status;
end $$;

revoke all on function public.transition_order(uuid,text,text,text) from public;
grant execute on function public.transition_order(uuid,text,text,text) to service_role;

-- ---------------------------------------------------------------------------
-- Corrected place_order: aggregates duplicate lines, validates cumulative
-- stock, and keeps all money math on the server.
-- ---------------------------------------------------------------------------
create or replace function public.place_order(payload jsonb, client_ip_hash text)
returns table(order_number text, whatsapp_e164 text)
language plpgsql security definer set search_path = public as $$
declare
  v_phone text := payload->>'phone_e164';
  v_window timestamptz := clock_timestamp();
  v_customer uuid;
  v_number integer;
  v_year integer := extract(year from now() at time zone 'Africa/Blantyre');
  v_order uuid := gen_random_uuid();
  v_subtotal integer := 0;
  v_delivery integer;
  v_total integer;
  v_line jsonb;
  v_product record;
  v_variant record;
  v_qty integer;
  v_price integer;
  v_whatsapp text;
  v_mode text;
  v_phone_hits integer;
  v_ip_hits integer;
begin
  if exists(select 1 from public.orders where idempotency_key = (payload->>'idempotency_key')::uuid) then
    return query select o.order_number, s.whatsapp_e164
      from public.orders o cross join public.store_settings s
      where o.idempotency_key = (payload->>'idempotency_key')::uuid;
    return;
  end if;

  delete from public.order_rate_limits where window_start < now() - interval '3 hours';

  perform pg_advisory_xact_lock(hashtext('bello-phone:' || v_phone));
  select coalesce(sum(hits),0) into v_phone_hits from public.order_rate_limits
    where bucket='phone' and bucket_key=v_phone and window_start > now() - interval '1 hour';
  if v_phone_hits >= 5 then raise exception 'RATE_LIMIT'; end if;
  insert into public.order_rate_limits(bucket,bucket_key,window_start,hits) values ('phone',v_phone,v_window,1);

  perform pg_advisory_xact_lock(hashtext('bello-ip:' || client_ip_hash));
  select coalesce(sum(hits),0) into v_ip_hits from public.order_rate_limits
    where bucket='ip' and bucket_key=client_ip_hash and window_start > now() - interval '1 hour';
  if v_ip_hits >= 20 then raise exception 'RATE_LIMIT'; end if;
  insert into public.order_rate_limits(bucket,bucket_key,window_start,hits) values ('ip',client_ip_hash,v_window,1);

  if jsonb_array_length(coalesce(payload->'lines','[]'::jsonb)) = 0 then raise exception 'EMPTY_CART'; end if;

  create temp table if not exists _bello_lines (
    product_id uuid,
    variant_id uuid,
    quantity integer,
    unit_price integer
  ) on commit drop;
  truncate _bello_lines;

  for v_line in select * from jsonb_array_elements(payload->'lines') loop
    v_qty := (v_line->>'quantity')::integer;
    if v_qty is null or v_qty < 1 then raise exception 'UNAVAILABLE'; end if;

    select p.* into v_product from public.products p
      join public.categories c on c.id = p.category_id
      where p.id = (v_line->>'product_id')::uuid and p.is_active;
    if not found then raise exception 'UNAVAILABLE'; end if;

    if v_line->>'variant_id' is not null then
      select * into v_variant from public.product_variants
        where id = (v_line->>'variant_id')::uuid and product_id = v_product.id and is_active;
      if not found then raise exception 'UNAVAILABLE'; end if;
      v_price := coalesce(v_variant.price_override, v_product.price);
    else
      if exists(select 1 from public.product_variants where product_id = v_product.id and is_active) then
        raise exception 'UNAVAILABLE';
      end if;
      v_price := v_product.price;
    end if;

    insert into _bello_lines values (v_product.id, nullif(v_line->>'variant_id','')::uuid, v_qty, v_price);
  end loop;

  -- Validate cumulative quantity per line identity against live stock.
  for v_product in
    select l.product_id, l.variant_id, sum(l.quantity)::integer as qty
    from _bello_lines l group by l.product_id, l.variant_id
  loop
    if v_product.variant_id is not null then
      select stock_quantity into v_qty from public.product_variants where id = v_product.variant_id for update;
      if not found or v_qty < v_product.qty then raise exception 'UNAVAILABLE'; end if;
    else
      select stock_quantity into v_qty from public.products where id = v_product.product_id for update;
      if not found or v_qty < v_product.qty then raise exception 'UNAVAILABLE'; end if;
    end if;
  end loop;

  select delivery_mode, flat_delivery_fee, whatsapp_e164 into v_mode, v_delivery, v_whatsapp
    from public.store_settings where id = true;
  if v_mode = 'quote' then v_delivery := null; elsif v_mode = 'free' then v_delivery := 0; end if;

  v_subtotal := coalesce((select sum(quantity * unit_price) from _bello_lines), 0);
  v_total := v_subtotal + coalesce(v_delivery, 0);

  insert into public.customers(full_name, phone_e164, phone_local, alternative_phone_e164, email)
  values (payload->>'full_name', v_phone, payload->>'phone_local',
          nullif(payload->>'alternative_phone_e164',''), nullif(payload->>'email',''))
  on conflict(phone_e164) do update
    set full_name = excluded.full_name,
        phone_local = excluded.phone_local,
        alternative_phone_e164 = coalesce(excluded.alternative_phone_e164, customers.alternative_phone_e164),
        email = coalesce(excluded.email, customers.email)
  returning id into v_customer;

  insert into public.order_counters(year,last_number) values (v_year,1)
  on conflict(year) do update set last_number = public.order_counters.last_number + 1
  returning last_number into v_number;

  insert into public.orders(id,order_number,idempotency_key,customer_id,delivery_address,city,latitude,longitude,google_maps_url,customer_map_url,delivery_instructions,subtotal,delivery_fee,total,status)
  values (v_order, format('BSB-%s-%s', v_year, lpad(v_number::text, 4, '0')),
          (payload->>'idempotency_key')::uuid, v_customer,
          payload->>'delivery_address', payload->>'city',
          nullif(payload->>'latitude','')::numeric, nullif(payload->>'longitude','')::numeric,
          nullif(payload->>'google_maps_url',''), nullif(payload->>'customer_map_url',''),
          nullif(payload->>'delivery_instructions',''),
          v_subtotal, v_delivery, v_total, 'pending_confirmation');

  insert into public.order_items(order_id, product_id, variant_id, product_name_snapshot,
    product_image_snapshot, unit_price, quantity, line_total, selected_size, selected_colour)
  select v_order, p.id, l.variant_id, p.name,
    (select image_url from public.product_images where product_id = p.id order by display_order limit 1),
    l.unit_price, l.quantity, l.unit_price * l.quantity, v.size, v.colour
  from _bello_lines l
  join public.products p on p.id = l.product_id
  left join public.product_variants v on v.id = l.variant_id;

  return query select format('BSB-%s-%s', v_year, lpad(v_number::text, 4, '0')), v_whatsapp;
end $$;

revoke all on function public.place_order(jsonb,text) from public;
grant execute on function public.place_order(jsonb,text) to service_role;

-- Allow admins to annotate orders without changing status.
create or replace function public.set_order_note(p_order_id uuid, p_note text)
returns void language sql security definer set search_path = public as $$
  update public.orders set internal_notes = p_note where id = p_order_id;
$$;
revoke all on function public.set_order_note(uuid,text) from public;
grant execute on function public.set_order_note(uuid,text) to service_role;
 
-- Atomic admin product save: product row, variants, and images.
create or replace function public.admin_save_product(p_id uuid, p_payload jsonb)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid := p_id;
  v_variant jsonb;
  v_image jsonb;
  v_variant_id uuid;
  v_keep uuid[] := '{}';
begin
  if v_id is null then
    insert into public.products(name,slug,description,category_id,price,original_price,condition,verified_authentic,
      specifications,measurements,stock_quantity,popularity_rank,featured,is_new_arrival,is_best_seller,is_active)
    values (p_payload->>'name', p_payload->>'slug', coalesce(p_payload->>'description',''),
      (p_payload->>'category_id')::uuid, (p_payload->>'price')::integer,
      nullif(p_payload->>'original_price','')::integer, p_payload->>'condition',
      coalesce((p_payload->>'verified_authentic')::boolean,false),
      coalesce(p_payload->'specifications','{}'::jsonb), coalesce(p_payload->'measurements','{}'::jsonb),
      coalesce((p_payload->>'stock_quantity')::integer,0),
      coalesce((p_payload->>'popularity_rank')::integer,0),
      coalesce((p_payload->>'featured')::boolean,false),
      coalesce((p_payload->>'is_new_arrival')::boolean,false),
      coalesce((p_payload->>'is_best_seller')::boolean,false),
      coalesce((p_payload->>'is_active')::boolean,true))
    returning id into v_id;
  else
    update public.products set
      name = p_payload->>'name',
      slug = p_payload->>'slug',
      description = coalesce(p_payload->>'description',''),
      category_id = (p_payload->>'category_id')::uuid,
      price = (p_payload->>'price')::integer,
      original_price = nullif(p_payload->>'original_price','')::integer,
      condition = p_payload->>'condition',
      verified_authentic = coalesce((p_payload->>'verified_authentic')::boolean,false),
      specifications = coalesce(p_payload->'specifications','{}'::jsonb),
      measurements = coalesce(p_payload->'measurements','{}'::jsonb),
      stock_quantity = coalesce((p_payload->>'stock_quantity')::integer,0),
      popularity_rank = coalesce((p_payload->>'popularity_rank')::integer,0),
      featured = coalesce((p_payload->>'featured')::boolean,false),
      is_new_arrival = coalesce((p_payload->>'is_new_arrival')::boolean,false),
      is_best_seller = coalesce((p_payload->>'is_best_seller')::boolean,false),
      is_active = coalesce((p_payload->>'is_active')::boolean,true)
    where id = v_id;
    if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;
  end if;

  -- Variants: update existing ids, insert new ones, remove the rest.
  for v_variant in select * from jsonb_array_elements(coalesce(p_payload->'variants','[]'::jsonb)) loop
    if nullif(v_variant->>'id','') is not null then
      v_variant_id := (v_variant->>'id')::uuid;
      update public.product_variants set
        size = nullif(v_variant->>'size',''),
        colour = nullif(v_variant->>'colour',''),
        stock_quantity = coalesce((v_variant->>'stock_quantity')::integer,0),
        price_override = nullif(v_variant->>'price_override','')::integer,
        image_url = nullif(v_variant->>'image_url',''),
        is_active = coalesce((v_variant->>'is_active')::boolean,true),
        sort_order = coalesce((v_variant->>'sort_order')::integer,0)
      where id = v_variant_id and product_id = v_id;
      v_keep := array_append(v_keep, v_variant_id);
    else
      insert into public.product_variants(product_id,size,colour,stock_quantity,price_override,image_url,is_active,sort_order)
      values (v_id, nullif(v_variant->>'size',''), nullif(v_variant->>'colour',''),
        coalesce((v_variant->>'stock_quantity')::integer,0),
        nullif(v_variant->>'price_override','')::integer,
        nullif(v_variant->>'image_url',''),
        coalesce((v_variant->>'is_active')::boolean,true),
        coalesce((v_variant->>'sort_order')::integer,0))
      returning id into v_variant_id;
      v_keep := array_append(v_keep, v_variant_id);
    end if;
  end loop;

  if coalesce(array_length(v_keep,1),0) = 0 then
    delete from public.product_variants where product_id = v_id;
  else
    delete from public.product_variants where product_id = v_id and not (id = any(v_keep));
  end if;

  -- Images: update existing ids, insert new ones, remove the rest.
  v_keep := '{}';
  for v_image in select * from jsonb_array_elements(coalesce(p_payload->'images','[]'::jsonb)) loop
    if nullif(v_image->>'id','') is not null then
      update public.product_images set
        image_url = v_image->>'image_url',
        alt = v_image->>'alt',
        display_order = coalesce((v_image->>'display_order')::integer,0)
      where id = (v_image->>'id')::uuid and product_id = v_id;
      v_keep := array_append(v_keep, (v_image->>'id')::uuid);
    else
      insert into public.product_images(product_id,image_url,alt,display_order)
      values (v_id, v_image->>'image_url', v_image->>'alt', coalesce((v_image->>'display_order')::integer,0))
      returning id into v_variant_id;
      v_keep := array_append(v_keep, v_variant_id);
    end if;
  end loop;

  if coalesce(array_length(v_keep,1),0) = 0 then
    delete from public.product_images where product_id = v_id;
  else
    delete from public.product_images where product_id = v_id and not (id = any(v_keep));
  end if;

  return v_id;
end $$;

revoke all on function public.admin_save_product(uuid,jsonb) from public;
grant execute on function public.admin_save_product(uuid,jsonb) to service_role;
 
-- Restrict order and admin RPCs to the server-side service role.
-- Supabase's default privileges grant EXECUTE on new public functions to
-- anon and authenticated; `revoke ... from public` alone does not remove
-- those role-specific grants.

revoke all on function public.place_order(jsonb, text) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, text) to service_role;

revoke all on function public.transition_order(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.transition_order(uuid, text, text, text) to service_role;

revoke all on function public.set_order_note(uuid, text) from public, anon, authenticated;
grant execute on function public.set_order_note(uuid, text) to service_role;

revoke all on function public.admin_save_product(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.admin_save_product(uuid, jsonb) to service_role;


-- Migration 7: corrected place_order for guest checkout.
-- Qualify store_settings columns whose names collide with this function's
-- OUT parameters (whatsapp_e164). Without this, every guest checkout fails
-- with "column reference whatsapp_e164 is ambiguous" before the order is saved.
create or replace function public.place_order(payload jsonb, client_ip_hash text)
returns table(order_number text, whatsapp_e164 text)
language plpgsql security definer set search_path = public as $$
declare
  v_phone text := payload->>'phone_e164';
  v_window timestamptz := clock_timestamp();
  v_customer uuid;
  v_number integer;
  v_year integer := extract(year from now() at time zone 'Africa/Blantyre');
  v_order uuid := gen_random_uuid();
  v_subtotal integer := 0;
  v_delivery integer;
  v_total integer;
  v_line jsonb;
  v_product record;
  v_variant record;
  v_qty integer;
  v_price integer;
  v_whatsapp text;
  v_mode text;
  v_phone_hits integer;
  v_ip_hits integer;
begin
  if exists(select 1 from public.orders where idempotency_key = (payload->>'idempotency_key')::uuid) then
    return query select o.order_number, s.whatsapp_e164
      from public.orders o cross join public.store_settings s
      where o.idempotency_key = (payload->>'idempotency_key')::uuid;
    return;
  end if;

  delete from public.order_rate_limits where window_start < now() - interval '3 hours';

  perform pg_advisory_xact_lock(hashtext('bello-phone:' || v_phone));
  select coalesce(sum(hits),0) into v_phone_hits from public.order_rate_limits
    where bucket='phone' and bucket_key=v_phone and window_start > now() - interval '1 hour';
  if v_phone_hits >= 5 then raise exception 'RATE_LIMIT'; end if;
  insert into public.order_rate_limits(bucket,bucket_key,window_start,hits) values ('phone',v_phone,v_window,1);

  perform pg_advisory_xact_lock(hashtext('bello-ip:' || client_ip_hash));
  select coalesce(sum(hits),0) into v_ip_hits from public.order_rate_limits
    where bucket='ip' and bucket_key=client_ip_hash and window_start > now() - interval '1 hour';
  if v_ip_hits >= 20 then raise exception 'RATE_LIMIT'; end if;
  insert into public.order_rate_limits(bucket,bucket_key,window_start,hits) values ('ip',client_ip_hash,v_window,1);

  if jsonb_array_length(coalesce(payload->'lines','[]'::jsonb)) = 0 then raise exception 'EMPTY_CART'; end if;

  create temp table if not exists _bello_lines (
    product_id uuid,
    variant_id uuid,
    quantity integer,
    unit_price integer
  ) on commit drop;
  truncate _bello_lines;

  for v_line in select * from jsonb_array_elements(payload->'lines') loop
    v_qty := (v_line->>'quantity')::integer;
    if v_qty is null or v_qty < 1 then raise exception 'UNAVAILABLE'; end if;

    select p.* into v_product from public.products p
      join public.categories c on c.id = p.category_id
      where p.id = (v_line->>'product_id')::uuid and p.is_active;
    if not found then raise exception 'UNAVAILABLE'; end if;

    if v_line->>'variant_id' is not null then
      select * into v_variant from public.product_variants
        where id = (v_line->>'variant_id')::uuid and product_id = v_product.id and is_active;
      if not found then raise exception 'UNAVAILABLE'; end if;
      v_price := coalesce(v_variant.price_override, v_product.price);
    else
      if exists(select 1 from public.product_variants where product_id = v_product.id and is_active) then
        raise exception 'UNAVAILABLE';
      end if;
      v_price := v_product.price;
    end if;

    insert into _bello_lines values (v_product.id, nullif(v_line->>'variant_id','')::uuid, v_qty, v_price);
  end loop;

  for v_product in
    select l.product_id, l.variant_id, sum(l.quantity)::integer as qty
    from _bello_lines l group by l.product_id, l.variant_id
  loop
    if v_product.variant_id is not null then
      select stock_quantity into v_qty from public.product_variants where id = v_product.variant_id for update;
      if not found or v_qty < v_product.qty then raise exception 'UNAVAILABLE'; end if;
    else
      select stock_quantity into v_qty from public.products where id = v_product.product_id for update;
      if not found or v_qty < v_product.qty then raise exception 'UNAVAILABLE'; end if;
    end if;
  end loop;

  select s.delivery_mode, s.flat_delivery_fee, s.whatsapp_e164
    into v_mode, v_delivery, v_whatsapp
    from public.store_settings s where s.id = true;
  if v_mode = 'quote' then v_delivery := null; elsif v_mode = 'free' then v_delivery := 0; end if;

  v_subtotal := coalesce((select sum(quantity * unit_price) from _bello_lines), 0);
  v_total := v_subtotal + coalesce(v_delivery, 0);

  insert into public.customers(full_name, phone_e164, phone_local, alternative_phone_e164, email)
  values (payload->>'full_name', v_phone, payload->>'phone_local',
          nullif(payload->>'alternative_phone_e164',''), nullif(payload->>'email',''))
  on conflict(phone_e164) do update
    set full_name = excluded.full_name,
        phone_local = excluded.phone_local,
        alternative_phone_e164 = coalesce(excluded.alternative_phone_e164, customers.alternative_phone_e164),
        email = coalesce(excluded.email, customers.email)
  returning id into v_customer;

  insert into public.order_counters(year,last_number) values (v_year,1)
  on conflict(year) do update set last_number = public.order_counters.last_number + 1
  returning last_number into v_number;

  insert into public.orders(id,order_number,idempotency_key,customer_id,delivery_address,city,latitude,longitude,google_maps_url,customer_map_url,delivery_instructions,subtotal,delivery_fee,total,status)
  values (v_order, format('BSB-%s-%s', v_year, lpad(v_number::text, 4, '0')),
          (payload->>'idempotency_key')::uuid, v_customer,
          payload->>'delivery_address', payload->>'city',
          nullif(payload->>'latitude','')::numeric, nullif(payload->>'longitude','')::numeric,
          nullif(payload->>'google_maps_url',''), nullif(payload->>'customer_map_url',''),
          nullif(payload->>'delivery_instructions',''),
          v_subtotal, v_delivery, v_total, 'pending_confirmation');

  insert into public.order_items(order_id, product_id, variant_id, product_name_snapshot,
    product_image_snapshot, unit_price, quantity, line_total, selected_size, selected_colour)
  select v_order, p.id, l.variant_id, p.name,
    (select image_url from public.product_images where product_id = p.id order by display_order limit 1),
    l.unit_price, l.quantity, l.unit_price * l.quantity, v.size, v.colour
  from _bello_lines l
  join public.products p on p.id = l.product_id
  left join public.product_variants v on v.id = l.variant_id;

  return query select format('BSB-%s-%s', v_year, lpad(v_number::text, 4, '0')), v_whatsapp;
end $$;

revoke all on function public.place_order(jsonb,text) from public;
grant execute on function public.place_order(jsonb,text) to service_role;
