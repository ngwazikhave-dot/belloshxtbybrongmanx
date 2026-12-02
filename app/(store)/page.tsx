import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getHomeData } from "@/lib/storefront";
import { LandingStage } from "@/components/store/landing-stage";
import { ProductRail } from "@/components/store/product-rail";
import { ProductRecommendations } from "@/components/store/product-recommendations";
import { selectProductRecommendations, selectRelatedProducts } from "@/lib/recommendations";
import type { HomepageSlide, StoreCategory, StoreProduct, StoreSettings } from "@/lib/catalog-types";

export const metadata: Metadata = {
  title: "BELLO$HXT by Brongman",
  description: "First Grade. Best Finds. Better Prices. Carefully selected thrift fashion, shoes and pre-owned iPhones in Lilongwe.",
};

function safeCampaignHref(value: string | null) {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

type HomeRail = { eyebrow: string; title: string; href: string; products: StoreProduct[] };

function categoryRailCopy(category: StoreCategory, settings: StoreSettings) {
  switch (category.slug) {
    case "iphones":
      return { eyebrow: settings.homepage_iphones_eyebrow, title: settings.homepage_iphones_title };
    case "shoes":
      return { eyebrow: settings.homepage_shoes_eyebrow, title: settings.homepage_shoes_title };
    case "clothing":
      return { eyebrow: settings.homepage_clothing_eyebrow, title: settings.homepage_clothing_title };
    default:
      return { eyebrow: "SHOP BY CATEGORY", title: category.name };
  }
}

function getHomeRails({ settings, categories, products, newArrivals, bestSellers }: Awaited<ReturnType<typeof getHomeData>>): HomeRail[] {
  const sources: HomeRail[] = [];
  if (settings.show_new_arrivals && newArrivals.length) {
    sources.push({ eyebrow: settings.homepage_new_arrivals_eyebrow, title: settings.homepage_new_arrivals_title, href: "/shop?sort=newest", products: newArrivals });
  }
  if (settings.show_best_sellers && bestSellers.length) {
    sources.push({ eyebrow: settings.homepage_best_sellers_eyebrow, title: settings.homepage_best_sellers_title, href: "/shop?sort=popularity", products: bestSellers });
  }

  const categoryRows = categories.filter((category) => {
    if (category.slug === "iphones") return settings.show_iphones;
    if (category.slug === "shoes") return settings.show_shoes;
    if (category.slug === "clothing") return settings.show_clothing;
    return true;
  });
  for (const category of categoryRows) {
    const items = products.filter((product) => product.category?.id === category.id);
    if (items.length) sources.push({ ...categoryRailCopy(category, settings), href: `/category/${category.slug}`, products: items });
  }

  const rows: HomeRail[] = [];
  const used = new Set<string>();
  for (const source of sources) {
    const uniqueProducts = source.products.filter((product) => !used.has(product.id)).slice(0, 8);
    if (!uniqueProducts.length) continue;
    rows.push({ ...source, products: uniqueProducts });
    for (const product of uniqueProducts) used.add(product.id);
    if (rows.length === 2) break;
  }
  return rows;
}

function PromoBanner({ settings }: { settings: StoreSettings }) {
  if (!settings.banner_image_url) return null;
  const href = safeCampaignHref(settings.banner_href);
  const content = (
    <section className="border-y border-[#D3E6F4] bg-[#E8F4FC] py-6 sm:py-10">
      <div className="mx-auto max-w-[1600px] px-0 sm:px-6 lg:px-8">
        <div className="relative aspect-[16/8] min-h-[15rem] overflow-hidden bg-[#E8F4FC] sm:aspect-[16/7]">
          <Image src={settings.banner_image_url} alt={settings.banner_eyebrow || settings.banner_title || "BELLO$HXT editorial image"} fill sizes="100vw" className="object-contain" />
        </div>
        {settings.banner_title ? (
          <div className="relative mx-4 -mt-2 border border-[#D3E6F4] bg-white/95 p-5 text-center sm:mx-8 sm:-mt-5 sm:p-8 lg:mx-12">
            {settings.banner_eyebrow ? <p className="section-kicker text-[#3D8FD4]">{settings.banner_eyebrow}</p> : null}
            <h2 className="mt-2 font-display text-3xl italic leading-tight text-[#16324A] sm:text-5xl">{settings.banner_title}</h2>
            {href && settings.banner_cta_label ? <span className="editorial-pill mt-5 inline-flex min-h-11 items-center justify-center border border-[#3D8FD4] bg-[#3D8FD4] px-6 text-[10px] font-semibold uppercase tracking-[.18em] text-white">{settings.banner_cta_label}</span> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
  return href ? <Link href={href} className="block" aria-label={settings.banner_cta_label || settings.banner_title || "View the BELLO$HXT editorial"}>{content}</Link> : content;
}

function ClosingBanner({ slide }: { slide: HomepageSlide | undefined }) {
  if (!slide) return null;
  const href = safeCampaignHref(slide.href);
  const content = (
    <section className="border-t border-[#D3E6F4] bg-[#E8F4FC] py-6 sm:py-10">
      <div className="mx-auto max-w-[1600px] px-0 sm:px-6 lg:px-8">
        <div className="relative aspect-[16/8] min-h-[15rem] overflow-hidden bg-[#E8F4FC] sm:aspect-[16/7]">
          <Image src={slide.image_url} alt={slide.alt || slide.title || "BELLO$HXT campaign image"} fill sizes="100vw" className="object-contain" />
        </div>
        <div className="relative mx-4 -mt-2 border border-[#D3E6F4] bg-white/95 p-5 text-center sm:mx-8 sm:-mt-5 sm:p-8 lg:mx-12">
          {slide.subtitle ? <p className="section-kicker text-[#3D8FD4]">{slide.subtitle}</p> : null}
          {slide.title ? <h2 className="mt-2 font-display text-3xl italic leading-tight text-[#16324A] sm:text-5xl">{slide.title}</h2> : null}
          {href ? <span className="mt-5 inline-block text-[10px] font-medium uppercase tracking-[.18em] text-[#16324A] underline underline-offset-4">Read more</span> : null}
        </div>
      </div>
    </section>
  );
  return href ? <Link href={href} className="block" aria-label={slide.title || "Read more"}>{content}</Link> : content;
}

async function HomePageContent() {
  const data = await getHomeData();
  const { settings, categories, productCount, slides, products } = data;
  const heroSlides = slides.filter((slide) => slide.placement === "hero");
  const closingSlide = slides.find((slide) => slide.placement === "closing");
  const rails = getHomeRails(data);
  const displayedIds = rails.flatMap((rail) => rail.products.map((product) => product.id));
  const recommendations = selectProductRecommendations(products, displayedIds, 6);
  const relatedByProductId = Object.fromEntries(recommendations.map(({ product }) => [product.id, selectRelatedProducts(product, products, 3)]));

  return (
    <>
      <LandingStage settings={settings} slides={heroSlides} />

      {rails[0] ? <ProductRail {...rails[0]} /> : null}
      <PromoBanner settings={settings} />
      {rails[1] ? <ProductRail {...rails[1]} /> : null}

      <ProductRecommendations recommendations={recommendations} relatedByProductId={relatedByProductId} />

      {categories.length && productCount ? (
        <section className="border-y border-[#D3E6F4] bg-white/75 px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="home-categories-title">
          <div className="mx-auto max-w-7xl text-center">
            <p className="section-kicker">{settings.homepage_categories_eyebrow}</p>
            <h2 id="home-categories-title" className="mt-2 font-display text-3xl italic text-[#16324A]">{settings.homepage_categories_title}</h2>
            <nav className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-3" aria-label="Shop categories">
              {categories.map((category) => <Link key={category.id} href={`/category/${category.slug}`} className="text-[10px] font-medium uppercase tracking-[.17em] text-[#16324A] hover:underline hover:underline-offset-4">{category.name}</Link>)}
            </nav>
          </div>
        </section>
      ) : null}

      <ClosingBanner slide={closingSlide} />
    </>
  );
}

function HomePageFallback() {
  return (
    <section className="grid min-h-[70svh] grid-cols-1 border-b border-[#D3E6F4] bg-[#F4FAFE] lg:grid-cols-[minmax(0,1.7fr)_minmax(20rem,.9fr)]">
      <div className="relative min-h-[46svh] bg-[#E8F4FC] sm:min-h-[54svh] lg:min-h-[70svh]">
        <Image src="/branding/landing-dusk.webp" alt="" fill priority sizes="(min-width: 1024px) 66vw, 100vw" className="object-contain" />
      </div>
      <div className="flex items-center border-t border-[#D3E6F4] p-5 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
        <div className="w-full border border-[#D3E6F4] bg-white/95 p-6 sm:p-8">
          <p className="section-kicker text-[#3D8FD4]">BELLO$HXT BY BRONGMAN · LILONGWE</p>
          <h1 className="mt-4 font-display text-5xl italic leading-[.96] text-[#16324A] sm:text-7xl">The pieces worth finding.</h1>
          <Link href="/shop" className="editorial-pill mt-7 inline-flex min-h-12 items-center justify-center border border-[#3D8FD4] bg-[#3D8FD4] px-7 text-[10px] font-semibold uppercase tracking-[.18em] text-white">Shop the edit</Link>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return <Suspense fallback={<HomePageFallback />}><HomePageContent /></Suspense>;
}
