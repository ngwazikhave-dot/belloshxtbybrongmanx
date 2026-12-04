import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getHomeData } from "@/lib/storefront";
import { LandingStage } from "@/components/store/landing-stage";
import { ProductRail } from "@/components/store/product-rail";
import { ProductRecommendations } from "@/components/store/product-recommendations";
import { selectProductRecommendations, selectRelatedProducts } from "@/lib/recommendations";
import { type HomepageSlide, type StoreCategory, type StoreProduct, type StoreSettings } from "@/lib/catalog-types";

export const metadata: Metadata = {
  title: "BELLO$HXT by Brongman",
  description: "First Grade. Best Finds. Better Prices. Carefully selected thrift fashion, shoes and pre-owned iPhones in Lilongwe, Malawi.",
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
    <section className="border-y border-sand bg-card py-8 sm:py-12">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="relative aspect-[16/8] min-h-[15rem] overflow-hidden bg-[#171717] sm:aspect-[16/6]">
          <Image src={settings.banner_image_url} alt={settings.banner_eyebrow || settings.banner_title || "BELLO$HXT editorial image"} fill sizes="100vw" className="object-cover" />
        </div>
        {settings.banner_title ? (
          <div className="relative mx-3 -mt-3 border border-sand bg-paper p-5 sm:mx-8 sm:-mt-6 sm:p-8 lg:mx-12">
            {settings.banner_eyebrow ? <p className="section-kicker text-brass">{settings.banner_eyebrow}</p> : null}
            <h2 className="mt-2 max-w-[16ch] font-display text-4xl font-semibold uppercase leading-[.9] tracking-[-.02em] text-ink sm:text-6xl">{settings.banner_title}</h2>
            {href && settings.banner_cta_label ? <span className="editorial-pill mt-5 inline-flex min-h-11 items-center justify-center border border-brass bg-brass px-6 text-[10px] font-semibold uppercase tracking-[.18em] text-[#101010]">{settings.banner_cta_label}</span> : null}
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
    <section className="border-t border-sand bg-paper py-10 sm:py-16">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="relative aspect-[16/8] min-h-[15rem] overflow-hidden bg-card sm:aspect-[16/6]">
          <Image src={slide.image_url} alt={slide.alt || slide.title || "BELLO$HXT campaign image"} fill sizes="100vw" className="object-cover" />
        </div>
        {slide.title || slide.subtitle ? (
          <div className="relative mx-3 -mt-3 border border-sand bg-card p-5 sm:mx-8 sm:-mt-6 sm:p-8 lg:mx-12">
            {slide.subtitle ? <p className="section-kicker text-brass">{slide.subtitle}</p> : null}
            {slide.title ? <h2 className="mt-2 max-w-[16ch] font-display text-4xl font-semibold uppercase leading-[.9] text-ink sm:text-6xl">{slide.title}</h2> : null}
            {href ? <span className="mt-5 inline-block text-[10px] font-medium uppercase tracking-[.18em] text-ink underline decoration-brass underline-offset-4">Read more</span> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
  return href ? <Link href={href} className="block" aria-label={slide.title || "Read more"}>{content}</Link> : content;
}

function FeaturedCollections({ categories, products, settings }: { categories: Awaited<ReturnType<typeof getHomeData>>["categories"]; products: StoreProduct[]; settings: StoreSettings }) {
  const collections = categories.filter((category) => {
    if (category.slug === "iphones" && !settings.show_iphones) return false;
    if (category.slug === "shoes" && !settings.show_shoes) return false;
    if (category.slug === "clothing" && !settings.show_clothing) return false;
    return category.count > 0 || Boolean(category.image_url);
  });
  if (!collections.length) return null;

  return (
    <section id="categories" className="scroll-mt-20 border-y border-sand bg-card py-14 sm:py-20" aria-labelledby="home-categories-title">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
          <div>
            <p className="section-kicker text-brass">{settings.homepage_categories_eyebrow}</p>
            <h2 id="home-categories-title" className="mt-2 max-w-[12ch] font-display text-4xl font-semibold uppercase leading-[.9] tracking-[-.02em] text-ink sm:text-6xl">{settings.homepage_categories_title}</h2>
          </div>
          <Link href="/shop" className="inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[.17em] text-ink underline decoration-brass underline-offset-4">Explore everything <span aria-hidden>↗</span></Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((category, index) => {
            const firstProduct = products.find((product) => product.category?.id === category.id);
            const image = category.image_url || firstProduct?.product_images[0]?.image_url || null;
            const countLabel = `${category.count} ${category.count === 1 ? "find" : "finds"}`;
            return (
              <Link key={category.id} href={`/category/${category.slug}`} className={`group relative min-h-[19rem] overflow-hidden border border-sand bg-paper sm:min-h-[23rem] ${index === 0 ? "lg:col-span-2" : ""}`}>
                {image ? <Image src={image} alt={category.name} fill sizes={index === 0 ? "(min-width: 1024px) 64vw, 100vw" : "(min-width: 1024px) 32vw, 100vw"} className="object-cover transition-transform duration-500 group-hover:scale-[1.025]" /> : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[.18em] text-brass">{countLabel}</p>
                    <h3 className="mt-1 font-display text-4xl font-semibold uppercase leading-[.88] text-white sm:text-5xl">{category.name}</h3>
                  </div>
                  <span className="grid h-11 w-11 shrink-0 place-items-center border border-white/70 text-white transition-colors group-hover:border-brass group-hover:bg-brass group-hover:text-[#101010]" aria-hidden>↗</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function BrandStory({ settings }: { settings: StoreSettings }) {
  return (
    <section id="story" className="scroll-mt-20 border-b border-sand bg-paper py-16 sm:py-24" aria-labelledby="brand-story-title">
      <div className="mx-auto grid max-w-[1600px] gap-8 px-4 sm:px-6 lg:grid-cols-[.75fr_1.25fr] lg:items-end lg:px-8">
        <div>
          <p className="section-kicker text-brass">About the shop · Lilongwe</p>
          <h2 id="brand-story-title" className="mt-3 max-w-[8ch] font-display text-5xl font-semibold uppercase leading-[.82] tracking-[-.025em] sm:text-7xl">Good pieces. Found again.</h2>
        </div>
        <div className="max-w-2xl lg:justify-self-end">
          <p className="text-base leading-7 text-stone sm:text-lg sm:leading-8">{settings.store_description}</p>
          <p className="mt-5 text-[10px] font-semibold uppercase tracking-[.18em] text-brass">{settings.tagline}</p>
          <Link href="/help" className="mt-7 inline-flex min-h-11 items-center border-b border-brass text-[10px] font-semibold uppercase tracking-[.15em]">Store information & contact</Link>
        </div>
      </div>
    </section>
  );
}

function HowItWorks({ whatsapp }: { whatsapp: string }) {
  return (
    <section className="border-b border-sand bg-card py-14 sm:py-20" aria-labelledby="how-title">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 sm:mb-10">
          <p className="section-kicker text-brass">Simple, direct, no account needed</p>
          <h2 id="how-title" className="mt-2 font-display text-4xl font-semibold uppercase leading-[.9] sm:text-6xl">How it works.</h2>
        </div>
        <ol className="grid gap-0 border-y border-sand md:grid-cols-3">
          {[
            { n: "01", title: "Find your piece", body: "Browse the live catalogue and check the listed condition, measurements, size and current stock." },
            { n: "02", title: "Add it to your bag", body: "Choose an available variant where required. Your bag stays in this browser while you shop." },
            { n: "03", title: "Send your order", body: `Enter delivery details as a guest. The order is saved first, then WhatsApp opens so the shop can confirm it at ${whatsapp}.` },
          ].map((step) => (
            <li key={step.n} className="border-b border-sand py-6 md:border-b-0 md:border-r md:px-6 md:py-8 md:first:pl-0 md:last:border-r-0 md:last:pr-0">
              <span className="font-display text-3xl font-semibold text-brass">{step.n}</span>
              <h3 className="mt-4 font-display text-2xl font-semibold uppercase">{step.title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-stone">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 max-w-xl text-xs leading-5 text-stone">WhatsApp confirmation does not mark an order paid. Delivery is priced using the current store settings shown at checkout.</p>
      </div>
    </section>
  );
}

function SocialShowcase({ settings }: { settings: StoreSettings }) {
  const socials = [
    settings.instagram_url ? { href: settings.instagram_url, label: "Instagram" } : null,
    settings.facebook_url ? { href: settings.facebook_url, label: "Facebook" } : null,
    settings.tiktok_url ? { href: settings.tiktok_url, label: "TikTok" } : null,
  ].filter(Boolean) as { href: string; label: string }[];
  if (!socials.length) return null;
  return (
    <section className="border-b border-sand bg-paper py-12 sm:py-16" aria-labelledby="social-title">
      <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <p className="section-kicker text-brass">The shop, elsewhere</p>
          <h2 id="social-title" className="mt-2 font-display text-4xl font-semibold uppercase leading-[.9] sm:text-5xl">Follow the finds.</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-stone">Follow the shop on its configured social channels for updates and new arrivals.</p>
        </div>
        <nav className="flex flex-wrap gap-2" aria-label="BELLO$HXT social media">
          {socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center border border-sand px-5 text-[10px] font-semibold uppercase tracking-[.16em] transition-colors hover:border-brass hover:text-brass">{social.label} <span className="ml-3 text-brass" aria-hidden>↗</span></a>)}
        </nav>
      </div>
    </section>
  );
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
      <FeaturedCollections categories={categories} products={products} settings={settings} />
      <PromoBanner settings={settings} />
      {rails[1] ? <ProductRail {...rails[1]} /> : null}
      {productCount ? <ProductRecommendations recommendations={recommendations} relatedByProductId={relatedByProductId} /> : null}
      <BrandStory settings={settings} />
      <HowItWorks whatsapp={settings.whatsapp_e164} />
      <SocialShowcase settings={settings} />
      <ClosingBanner slide={closingSlide} />
    </>
  );
}

function HomePageFallback() {
  return (
    <section className="grid min-h-[70svh] grid-cols-1 border-b border-sand bg-paper lg:grid-cols-[minmax(0,1.55fr)_minmax(24rem,.9fr)]">
      <div className="flex min-h-[45svh] items-end bg-card p-6 sm:min-h-[55svh] sm:p-10 lg:min-h-[70svh] lg:p-12">
        <span className="font-display text-[clamp(4rem,12vw,10rem)] font-semibold uppercase leading-[.76] tracking-[-.04em] text-paper/30">BELLO$<br />HXT</span>
      </div>
      <div className="flex items-center border-t border-sand p-6 sm:p-10 lg:border-l lg:border-t-0">
        <div>
          <p className="section-kicker text-brass">BELLO$HXT BY BRONGMAN · LILONGWE</p>
          <h1 className="mt-4 max-w-[8ch] font-display text-6xl font-semibold uppercase leading-[.82] text-ink sm:text-8xl">The pieces worth finding.</h1>
          <Link href="/shop" className="editorial-pill mt-7 inline-flex min-h-12 w-full items-center justify-center border border-brass bg-brass px-7 text-[10px] font-semibold uppercase tracking-[.18em] text-[#101010] sm:w-auto">Shop Fits</Link>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return <Suspense fallback={<HomePageFallback />}><HomePageContent /></Suspense>;
}
