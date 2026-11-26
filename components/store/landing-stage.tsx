"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, Plus } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { StoreMenu } from "@/components/layout/store-menu";
import { SoapBubbleSurface } from "@/components/soap-bubble";
import { lightMaterial } from "@/lib/soap-bubble-theme";
import {
  productConditionLabel,
  productPrimaryImage,
  productStock,
  type StoreCategory,
  type StoreProduct,
  type StoreSettings,
} from "@/lib/catalog-types";

type Props = {
  settings: StoreSettings;
  categories: StoreCategory[];
  featured: StoreProduct[];
  nextProduct: StoreProduct | null;
  backgroundUrl: string;
  backgroundAlt: string;
};

function productNote(product: StoreProduct) {
  const firstMeasurement = Object.entries(product.measurements).find(([, value]) => value !== null && value !== "" && value !== undefined);
  if (firstMeasurement) return `${firstMeasurement[0].replaceAll("_", " ")} ${String(firstMeasurement[1])}`;
  const firstSpec = Object.entries(product.specifications).find(([, value]) => value !== null && value !== "" && value !== undefined);
  return firstSpec ? String(firstSpec[1]) : null;
}

export function LandingStage({ settings, categories, featured, nextProduct, backgroundUrl, backgroundAlt }: Props) {
  const { count, openDrawer, addLine } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const hero = featured[0] ?? null;
  const side = featured[1] ?? null;
  const heroImage = hero ? productPrimaryImage(hero) : null;
  const sideImage = side ? productPrimaryImage(side) : null;
  const heroStock = hero ? productStock(hero) : 0;
  const heroNeedsChoice = hero ? hero.product_variants.length > 0 : false;
  const heroNeedsSize = hero ? hero.product_variants.some((variant) => variant.size) : false;
  const note = hero ? productNote(hero) : null;
  const stripProduct = nextProduct ?? hero;
  const stripImage = stripProduct ? productPrimaryImage(stripProduct) : null;
  const stripCategory = stripProduct?.category ?? categories[0] ?? null;
  const stripCategoryImage = categories.find((category) => category.slug === stripCategory?.slug)?.image_url ?? categories[0]?.image_url ?? null;
  const stripHref = stripProduct ? `/product/${stripProduct.slug}` : "/shop";
  const stripLabel = stripProduct
    ? `${stripProduct.category?.name ?? "FIND"} · ${stripProduct.name}`
    : stripCategory
      ? `${stripCategory.name} · The edit`
      : "The edit";

  const addHero = () => {
    if (!hero || heroStock <= 0 || heroNeedsChoice) return;
    const added = addLine({ productId: hero.id, variantId: null, quantity: 1 }, hero.stock_quantity);
    if (!added) return;
  };

  const heroAction = hero ? (
    heroNeedsChoice ? (
      <Link
        href={`/product/${hero.slug}`}
        className="inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-[10px] font-semibold uppercase tracking-[.2em] text-paper"
      >
        {heroNeedsSize ? "Choose size" : "Choose options"}
      </Link>
    ) : (
      <button
        type="button"
        onClick={addHero}
        disabled={heroStock <= 0}
        className="inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-[10px] font-semibold uppercase tracking-[.2em] text-paper disabled:opacity-50"
      >
        {heroStock <= 0 ? "Sold" : "Add to cart"}
      </button>
    )
  ) : null;

  const heroPlus = hero ? (
    heroNeedsChoice ? (
      <Link
        href={`/product/${hero.slug}`}
        aria-label={`View ${hero.name}`}
        className="grid h-10 w-10 place-items-center rounded-full bg-ink text-paper sm:h-11 sm:w-11"
      >
        <Plus size={17} />
      </Link>
    ) : (
      <button
        type="button"
        onClick={addHero}
        disabled={heroStock <= 0}
        aria-label={`Add ${hero.name} to cart`}
        className="grid h-10 w-10 place-items-center rounded-full bg-ink text-paper disabled:opacity-50 sm:h-11 sm:w-11"
      >
        <Plus size={17} />
      </button>
    )
  ) : null;

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-charcoal">
      <Image src={backgroundUrl} alt={backgroundAlt} fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/15 to-ink/75" />

      <SoapBubbleSurface
        as="nav"
        {...lightMaterial}
        className="absolute inset-x-4 top-4 z-20 max-w-[calc(100%-2rem)] rounded-full px-3 py-2 text-ink sm:inset-x-6 sm:max-w-[calc(100%-3rem)] lg:left-1/2 lg:right-auto lg:w-[min(1120px,calc(100%-48px))] lg:max-w-none lg:-translate-x-1/2"
      >
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full bg-paper/55" />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link href="/" className="flex flex-col leading-none" aria-label={`${settings.store_name} home`}>
            <span className="font-display text-sm tracking-[.18em]">BELLO$HXT</span>
            <span className="mt-1 text-[8px] font-medium tracking-[.26em] text-ink/65">BY BRONGMAN</span>
          </Link>
          <div className="hidden items-center gap-6 text-[11px] font-medium lg:flex">
            {categories.slice(0, 4).map((category) => (
              <Link key={category.slug} href={`/category/${category.slug}`} className="transition-opacity hover:opacity-60">
                {category.name}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full border border-ink/20">
              <Menu size={17} />
            </button>
            <Link href="/shop" className="inline-flex min-h-10 items-center rounded-full bg-ink px-5 text-[11px] font-semibold tracking-[.08em] text-paper">
              Shop
            </Link>
          </div>
        </div>
      </SoapBubbleSurface>

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1500px] flex-col px-4 pb-4 pt-20 sm:px-6 sm:pt-28 lg:px-8">
        <SoapBubbleSurface
          {...lightMaterial}
          className="mx-auto w-full rounded-[30px] p-3 text-ink sm:p-5 lg:w-[82%] lg:p-6"
        >
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[30px] bg-paper/50" />
          <div className="relative z-10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-4 sm:gap-6">
              <div>
                <p className="text-[9px] font-semibold tracking-[.22em] text-ink/60">BY BRONGMAN</p>
                {hero ? <p className="mt-1 font-display text-[clamp(2.6rem,9vw,5.6rem)] leading-[.72] tracking-[-.06em]">01</p> : null}
              </div>
            </div>
            {hero ? (
              <dl className="order-3 mt-1 grid w-full grid-cols-2 gap-x-4 gap-y-2 text-[9px] sm:order-2 sm:mt-0 sm:max-w-md sm:grid-cols-3 sm:text-[10px]">
                  <div>
                    <dt className="uppercase tracking-[.16em] text-ink/50">Piece</dt>
                    <dd className="mt-1 leading-4">
                      {hero.name}
                      {hero.category ? <span className="block text-ink/60">{hero.category.name}</span> : null}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-[.16em] text-ink/50">Condition</dt>
                    <dd className="mt-1 leading-4">{productConditionLabel(hero)}</dd>
                  </div>
                  {note ? (
                    <div>
                      <dt className="uppercase tracking-[.16em] text-ink/50">Note</dt>
                      <dd className="mt-1 leading-4 capitalize">{note}</dd>
                    </div>
                  ) : null}
              </dl>
            ) : null}
            <div className="order-2 flex items-center gap-2">
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex min-h-10 items-center rounded-full bg-ink px-4 text-[10px] font-semibold uppercase tracking-[.16em] text-paper"
              >
                Cart{count > 0 ? ` (${count})` : ""}
              </button>
              <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open category menu" className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 sm:hidden">
                <Menu size={17} />
              </button>
            </div>
          </div>

          {hero ? (
            <div className={`mt-4 grid gap-3 ${side ? "sm:grid-cols-[.34fr_.66fr]" : ""}`}>
              {side ? (
                <SoapBubbleSurface {...lightMaterial} className="order-2 rounded-[22px] p-2 sm:order-1">
                  <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[22px] bg-paper/40" />
                  <div className="relative z-10">
                  <Link href={`/product/${side.slug}`} className="group block">
                    <div className="relative h-32 overflow-hidden rounded-[16px] bg-charcoal/15 sm:h-auto sm:aspect-[4/5]">
                      {sideImage ? (
                        <Image src={sideImage.image_url} alt={sideImage.alt || side.name} fill sizes="(min-width: 1024px) 28vw, 100vw" className="object-cover transition-transform duration-[400ms] motion-safe:group-hover:scale-[1.03]" />
                      ) : (
                        <div className="grid h-full place-items-center px-4 text-center font-display text-xl">{side.name}</div>
                      )}
                      <span className="absolute left-2 top-2 max-w-[80%] bg-paper/85 px-2 py-1 text-[9px] uppercase leading-4 tracking-[.12em]">
                        {side.name}
                        {side.category ? <span className="block text-ink/55">{side.category.name}</span> : null}
                      </span>
                      <span className="absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-full bg-paper text-ink">
                        <ArrowUpRight size={16} />
                      </span>
                    </div>
                  </Link>
                  {side.category ? (
                    <Link href={`/category/${side.category.slug}`} className="mt-2 inline-flex min-h-8 items-center rounded-full bg-paper/75 px-3 text-[9px] font-semibold uppercase tracking-[.14em] text-ink">
                      Shop {side.category.name}
                    </Link>
                  ) : null}
                  </div>
                </SoapBubbleSurface>
              ) : null}

              <div className={`relative order-1 overflow-hidden rounded-[22px] bg-charcoal sm:order-2 ${side ? "min-h-[220px]" : "min-h-[300px] sm:min-h-[420px]"}`}>
                {heroImage ? (
                  <Image src={heroImage.image_url} alt={heroImage.alt || hero.name} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" priority />
                ) : (
                  <div className="grid h-full min-h-[300px] place-items-center px-6 text-center font-display text-3xl text-paper">{hero.name}</div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/80 to-transparent" />
                <span className="absolute bottom-[4.5rem] left-4 max-w-[70%] text-[9px] font-semibold uppercase leading-4 tracking-[.16em] text-paper sm:bottom-4 sm:max-w-[55%] sm:text-[10px]">{hero.name}</span>
                <Link href={`/product/${hero.slug}`} aria-label={`View ${hero.name}`} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-paper/85 text-ink">
                  <ArrowUpRight size={17} />
                </Link>
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  {heroAction}
                  {heroPlus}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[240px] flex-col items-center justify-center px-4 text-center sm:min-h-[320px]">
              <p className="font-display text-3xl tracking-tight sm:text-4xl">BELLO$HXT</p>
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[.22em] text-ink/60">The edit is being photographed</p>
            </div>
          )}
          </div>
        </SoapBubbleSurface>

        <SoapBubbleSurface {...lightMaterial} className="mt-5 rounded-full p-1.5 text-ink sm:mt-6">
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full bg-paper/50" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-charcoal/15">
              {stripImage ? (
                <Image src={stripImage.image_url} alt={stripImage.alt || stripLabel} fill sizes="44px" className="object-cover" />
              ) : stripCategoryImage ? (
                <Image src={stripCategoryImage} alt={stripCategory?.name ?? "Shop category"} fill sizes="44px" className="object-cover" />
              ) : (
                <span className="grid h-full place-items-center font-display text-sm">$</span>
              )}
            </div>
            <p className="min-w-0 flex-1 truncate text-[10px] font-semibold uppercase tracking-[.16em]">{stripLabel}</p>
            <Link href={stripHref} aria-label={stripProduct ? `View ${stripProduct.name}` : "Shop the edit"} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-paper">
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </SoapBubbleSurface>
      </div>

      <StoreMenu open={menuOpen} onClose={() => setMenuOpen(false)} categories={categories} settings={settings} />
    </section>
  );
}
