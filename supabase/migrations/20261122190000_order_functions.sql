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
