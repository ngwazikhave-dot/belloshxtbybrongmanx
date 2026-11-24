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
