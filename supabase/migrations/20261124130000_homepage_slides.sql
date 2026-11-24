-- Additive: homepage slides and the BELLO$HXT storefront name.
create table if not exists public.homepage_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt text not null,
  title text not null default '',
  subtitle text not null default '',
  href text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists homepage_slides_active_idx
  on public.homepage_slides (is_active, sort_order);

drop trigger if exists homepage_slides_updated on public.homepage_slides;
create trigger homepage_slides_updated
  before update on public.homepage_slides
  for each row execute function public.set_updated_at();

alter table public.homepage_slides enable row level security;

drop policy if exists homepage_slides_public_read on public.homepage_slides;
create policy homepage_slides_public_read on public.homepage_slides
  for select using (is_active or public.is_admin());

drop policy if exists homepage_slides_admin_all on public.homepage_slides;
create policy homepage_slides_admin_all on public.homepage_slides
  for all using (public.is_admin()) with check (public.is_admin());

update public.store_settings
set store_name = 'BELLO$HXT by Brongman',
    store_description = 'Discover carefully selected first-grade thrift fashion, premium footwear and iPhones at prices worth shopping for.',
    tagline = 'First Grade. Best Finds. Better Prices.'
where id = true;
