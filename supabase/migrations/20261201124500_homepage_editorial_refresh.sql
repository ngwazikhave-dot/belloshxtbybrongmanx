-- Additive: editable homepage announcement, campaign copy and campaign placement.
-- Existing settings and slides are preserved; new fields receive truthful local defaults.
alter table public.store_settings
  add column if not exists announcement_enabled boolean not null default true,
  add column if not exists announcement_text text not null default 'First Grade. Best Finds. Better Prices.',
  add column if not exists announcement_link_label text not null default 'Read more',
  add column if not exists announcement_href text default '/shop',
  add column if not exists homepage_hero_eyebrow text not null default 'BELLO$HXT BY BRONGMAN · LILONGWE',
  add column if not exists homepage_hero_title text not null default 'The pieces worth finding.',
  add column if not exists homepage_hero_cta_label text not null default 'Shop the edit',
  add column if not exists homepage_hero_cta_href text default '/shop',
  add column if not exists homepage_categories_eyebrow text not null default 'THE EDIT',
  add column if not exists homepage_categories_title text not null default 'Shop by category.',
  add column if not exists homepage_new_arrivals_eyebrow text not null default 'NEW FINDS',
  add column if not exists homepage_new_arrivals_title text not null default 'Just landed.',
  add column if not exists homepage_best_sellers_eyebrow text not null default 'BELLO$HXT PICKS',
  add column if not exists homepage_best_sellers_title text not null default 'Worth finding.',
  add column if not exists homepage_iphones_eyebrow text not null default 'TECH EDIT',
  add column if not exists homepage_iphones_title text not null default 'Phones worth owning.',
  add column if not exists homepage_shoes_eyebrow text not null default 'STEP OUT',
  add column if not exists homepage_shoes_title text not null default 'Good shoes, better finds.',
  add column if not exists homepage_clothing_eyebrow text not null default 'WARDROBE',
  add column if not exists homepage_clothing_title text not null default 'The rotation.';

alter table public.homepage_slides
  add column if not exists placement text not null default 'hero';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'homepage_slides_placement_check'
      and conrelid = 'public.homepage_slides'::regclass
  ) then
    alter table public.homepage_slides
      add constraint homepage_slides_placement_check
      check (placement in ('hero', 'closing'));
  end if;
end $$;

create index if not exists homepage_slides_active_placement_idx
  on public.homepage_slides (is_active, placement, sort_order);
