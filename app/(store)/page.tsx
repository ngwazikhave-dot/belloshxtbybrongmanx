import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getHomeData } from "@/lib/storefront";
import { ProductGrid } from "@/components/products/store-product-card";
import { Reveal } from "@/components/ui/reveal";
import { LandingStage } from "@/components/store/landing-stage";

export const metadata: Metadata = {
  title: "BELLO$HXT by Brongman",
  description: "First Grade. Best Finds. Better Prices. Carefully selected thrift fashion, shoes and pre-owned iPhones in Lilongwe.",
};

function Band({
  eyebrow,
  title,
  href,
  children,
}: {
  eyebrow: string;
  title: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[.18em] text-brass">{eyebrow}</p>
          <h2 className="mt-2 font-display text-4xl">{title}</h2>
        </div>
        {href ? <Link href={href} className="shrink-0 text-sm underline underline-offset-4">View all</Link> : null}
      </div>
      <Reveal>{children}</Reveal>
    </section>
  );
}

function safeBannerHref(value: string | null) {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function PromoBanner({ settings }: { settings: Awaited<ReturnType<typeof getHomeData>>["settings"] }) {
  if (!settings.banner_image_url || !settings.banner_title) return null;
  const href = safeBannerHref(settings.banner_href);
  const content = (
    <div className="relative mx-auto min-h-48 max-w-7xl overflow-hidden rounded-[22px] bg-charcoal px-6 py-8 text-paper sm:min-h-64 sm:px-10 sm:py-10">
      <Image src={settings.banner_image_url} alt="" fill sizes="(min-width: 1280px) 1216px, calc(100vw - 32px)" className="object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/45 to-ink/10" />
      <div className="relative z-10 max-w-xl">
        {settings.banner_eyebrow ? <p className="text-xs font-semibold uppercase tracking-[.2em] text-brass">{settings.banner_eyebrow}</p> : null}
        <h2 className="mt-2 font-display text-3xl sm:text-5xl">{settings.banner_title}</h2>
        {href && settings.banner_cta_label ? <span className="mt-5 inline-flex min-h-11 items-center rounded-full bg-paper px-5 text-sm font-semibold text-ink">{settings.banner_cta_label}</span> : null}
      </div>
    </div>
  );

  return (
    <section className="px-4 pt-4 sm:px-6 lg:px-8" aria-label="Store promotion">
      {href ? <Link href={href} className="block">{content}</Link> : content}
    </section>
  );
}

async function HomePageContent() {
  const { settings, categories, productCount, featured, nextProduct, newArrivals, bestSellers, iphones, shoes, clothing, slides } = await getHomeData();
  const background = slides[0]?.image_url ?? "/branding/landing-dusk.webp";
  const backgroundAlt = slides[0]?.alt || "Dusk over open ground";

  return (
    <>
      <PromoBanner settings={settings} />
      <LandingStage
        settings={settings}
        categories={categories}
        featured={featured}
        nextProduct={nextProduct}
        backgroundUrl={background}
        backgroundAlt={backgroundAlt}
      />

      {productCount > 0 && categories.length ? (
        <Band eyebrow="SHOP BY FLOOR" title="The edit, by category." href="/shop">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.map((category, index) => (
              <Link key={category.slug} href={`/category/${category.slug}`} className="group relative aspect-[4/5] overflow-hidden rounded-[20px] bg-sand">
                {category.image_url ? (
                  <Image src={category.image_url} alt={`${category.name} category`} fill priority={index < 4} sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]" />
                ) : null}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-4 pb-4 pt-16 font-display text-xl text-paper">
                  {category.name}
                  <span className="ml-2 text-sm text-paper/70">{category.count}</span>
                </span>
              </Link>
            ))}
          </div>
        </Band>
      ) : null}

      {settings.show_new_arrivals && newArrivals.length ? (
        <Band eyebrow="JUST IN" title="New arrivals." href="/shop?sort=newest">
          <ProductGrid products={newArrivals} />
        </Band>
      ) : null}

      {settings.show_iphones && iphones.length ? (
        <Band eyebrow="THE PHONE EDIT" title="Featured iPhones." href="/category/iphones">
          <ProductGrid products={iphones} />
        </Band>
      ) : null}

      {settings.show_shoes && shoes.length ? (
        <Band eyebrow="STEP OUT" title="Shoes." href="/category/shoes">
          <ProductGrid products={shoes} />
        </Band>
      ) : null}

      {settings.show_clothing && clothing.length ? (
        <Band eyebrow="THE WARDROBE" title="Clothing." href="/category/clothing">
          <ProductGrid products={clothing} />
        </Band>
      ) : null}

      {settings.show_best_sellers && bestSellers.length ? (
        <Band eyebrow="MOST WANTED" title="Best sellers." href="/shop?sort=popularity">
          <ProductGrid products={bestSellers} />
        </Band>
      ) : null}
    </>
  );
}

function HomePageFallback() {
  return (
    <main className="relative flex min-h-[82svh] items-end overflow-hidden bg-ink px-6 pb-16 pt-28 text-paper sm:px-10 lg:px-16">
      <Image src="/branding/landing-dusk.webp" alt="" fill priority sizes="100vw" className="object-cover opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/20" />
      <div className="relative z-10 max-w-3xl">
        <p className="text-xs font-semibold tracking-[.24em] text-brass">BELLO$HXT BY BRONGMAN · LILONGWE</p>
        <h1 className="mt-4 font-display text-5xl leading-[.98] tracking-tight sm:text-7xl">First grade.<br />Best finds.</h1>
        <p className="mt-5 max-w-lg text-paper/80">Carefully selected thrift fashion, shoes and pre-owned iPhones.</p>
        <Link href="/shop" className="mt-8 inline-flex rounded-full bg-paper px-6 py-3 text-sm font-semibold text-ink">Explore the shop</Link>
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageFallback />}>
      <HomePageContent />
    </Suspense>
  );
}
