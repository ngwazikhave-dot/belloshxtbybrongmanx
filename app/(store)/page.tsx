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

async function HomePageContent() {
  const { settings, categories, productCount, featured, nextProduct, newArrivals, bestSellers, slides } = await getHomeData();
  const background = slides[0]?.image_url ?? "/branding/landing-dusk.webp";
  const backgroundAlt = slides[0]?.alt || "Dusk over open ground";

  return (
    <>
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
