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
