import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getHomeData } from "@/lib/storefront";
import { LandingStage } from "@/components/store/landing-stage";
import { ProductRail } from "@/components/store/product-rail";
import type { HomepageSlide, StoreSettings } from "@/lib/catalog-types";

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

function PromoBanner({ settings }: { settings: StoreSettings }) {
  if (!settings.banner_image_url || !settings.banner_title) return null;
  const href = safeCampaignHref(settings.banner_href);
  const content = (
    <div className="relative flex min-h-[26rem] w-full items-end overflow-hidden bg-[#292723] px-6 pb-10 pt-16 text-white sm:min-h-[32rem] sm:px-10 sm:pb-14 lg:items-center lg:justify-end lg:px-20">
      <Image src={settings.banner_image_url} alt={settings.banner_eyebrow || "BELLO$HXT editorial campaign"} fill sizes="100vw" className="object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-black/30" />
      <div className="relative z-10 mx-auto w-full max-w-7xl text-center lg:mx-0 lg:w-[48%] lg:text-right">
        {settings.banner_eyebrow ? <p className="text-[9px] font-medium uppercase tracking-[.24em] sm:text-[10px]">{settings.banner_eyebrow}</p> : null}
        <h2 className="mt-3 font-display text-4xl italic leading-[.95] sm:text-6xl">{settings.banner_title}</h2>
        {href && settings.banner_cta_label ? (
          <span className="editorial-pill mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-white bg-white px-6 text-[10px] font-semibold uppercase tracking-[.18em] text-ink transition-colors hover:bg-ink hover:text-white">
            {settings.banner_cta_label}
          </span>
        ) : null}
      </div>
    </div>
  );
  return href ? <Link href={href} className="block" aria-label={settings.banner_cta_label || settings.banner_title}>{content}</Link> : content;
}

function ClosingBanner({ slide }: { slide: HomepageSlide | undefined }) {
  if (!slide) return null;
  const href = safeCampaignHref(slide.href);
  const content = (
    <div className="relative flex min-h-[24rem] w-full items-end justify-center overflow-hidden bg-[#292723] px-6 pb-10 pt-16 text-center text-white sm:min-h-[34rem] sm:pb-14">
      <Image src={slide.image_url} alt={slide.alt} fill sizes="100vw" className="object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-black/25" />
      <div className="relative z-10 max-w-3xl">
        <p className="text-[9px] font-medium uppercase tracking-[.24em] sm:text-[10px]">{slide.subtitle || "BELLO$HXT BY BRONGMAN"}</p>
        <h2 className="mt-3 font-display text-4xl italic leading-[.95] sm:text-6xl">{slide.title || "The pieces worth finding."}</h2>
        {href ? <span className="mt-4 inline-block text-[10px] font-medium uppercase tracking-[.2em] underline underline-offset-4">Read more</span> : null}
      </div>
    </div>
  );
  return href ? <Link href={href} className="block" aria-label={slide.title || "Read more"}>{content}</Link> : content;
}

async function HomePageContent() {
  const { settings, categories, productCount, newArrivals, bestSellers, iphones, shoes, clothing, slides } = await getHomeData();
  const heroSlides = slides.filter((slide) => slide.placement === "hero");
  const closingSlide = slides.find((slide) => slide.placement === "closing");

  return (
    <>
      <LandingStage settings={settings} slides={heroSlides} />

      {settings.show_new_arrivals && newArrivals.length ? (
        <ProductRail eyebrow={settings.homepage_new_arrivals_eyebrow} title={settings.homepage_new_arrivals_title} href="/shop?sort=newest" products={newArrivals} />
      ) : null}

      <PromoBanner settings={settings} />

      {settings.show_best_sellers && bestSellers.length ? (
        <ProductRail eyebrow={settings.homepage_best_sellers_eyebrow} title={settings.homepage_best_sellers_title} href="/shop?sort=popularity" products={bestSellers} />
      ) : null}

      {settings.show_iphones && iphones.length ? (
        <ProductRail eyebrow={settings.homepage_iphones_eyebrow} title={settings.homepage_iphones_title} href="/category/iphones" products={iphones} />
      ) : null}

      {settings.show_shoes && shoes.length ? (
        <ProductRail eyebrow={settings.homepage_shoes_eyebrow} title={settings.homepage_shoes_title} href="/category/shoes" products={shoes} />
      ) : null}

      {settings.show_clothing && clothing.length ? (
        <ProductRail eyebrow={settings.homepage_clothing_eyebrow} title={settings.homepage_clothing_title} href="/category/clothing" products={clothing} />
      ) : null}

      {categories.length && productCount ? (
        <section className="border-y border-ink/10 px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="home-categories-title">
          <div className="mx-auto max-w-7xl text-center">
            <p className="section-kicker">{settings.homepage_categories_eyebrow}</p>
            <h2 id="home-categories-title" className="mt-2 font-display text-3xl italic">{settings.homepage_categories_title}</h2>
            <nav className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-3" aria-label="Shop categories">
              {categories.map((category) => <Link key={category.id} href={`/category/${category.slug}`} className="text-[10px] font-medium uppercase tracking-[.17em] hover:underline hover:underline-offset-4">{category.name}</Link>)}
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
    <section className="relative flex h-[70svh] min-h-[30rem] items-center justify-center overflow-hidden bg-[#292723] px-5 text-center text-white">
      <Image src="/branding/landing-dusk.webp" alt="" fill priority sizes="100vw" className="object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-black/30" />
      <div className="relative z-10">
        <p className="section-kicker text-white">BELLO$HXT BY BRONGMAN · LILONGWE</p>
        <h1 className="mt-5 font-display text-6xl italic sm:text-8xl">The pieces worth finding.</h1>
        <Link href="/shop" className="editorial-pill mt-7 inline-flex min-h-12 items-center rounded-full border border-white bg-white px-7 text-[10px] font-semibold uppercase tracking-[.18em] text-ink hover:bg-ink hover:text-white">Shop the edit</Link>
      </div>
    </section>
  );
}

export default function HomePage() {
  return <Suspense fallback={<HomePageFallback />}><HomePageContent /></Suspense>;
}
