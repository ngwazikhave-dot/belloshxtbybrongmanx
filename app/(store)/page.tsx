import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getHomeData } from "@/lib/storefront";
import { ProductGrid } from "@/components/products/store-product-card";
import { Reveal } from "@/components/ui/reveal";
import { HeroSlides } from "@/components/store/hero-slides";
import { BubbleLink } from "@/components/ui/bubble-link";
import { darkMaterial } from "@/lib/soap-bubble-theme";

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

export default async function HomePage() {
  const { settings, categories, newArrivals, bestSellers, iphones, shoes, clothing, slides } = await getHomeData();
  const banner = settings.banner_image_url && settings.banner_title ? settings : null;

  return (
    <>
      <section className="overflow-hidden bg-charcoal text-paper">
        <div className="mx-auto max-w-7xl px-4 pb-9 pt-12 sm:px-6 sm:pb-12 sm:pt-16 lg:px-8">
          <p className="text-xs font-semibold tracking-[.2em] text-sand">BY BRONGMAN</p>
          <p className="mt-3 text-xs font-semibold tracking-[.2em] text-paper/60">{settings.tagline.toUpperCase()}</p>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.4rem,10.5vw,4.8rem)] leading-[.94] tracking-tight">GOOD FINDS. GREAT STYLE. BETTER PRICES.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-paper/85">{settings.store_description}</p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <BubbleLink href="/shop" className="min-h-12 px-6 text-sm font-semibold" material={darkMaterial}>Shop Now</BubbleLink>
            <Link className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4" href="/category/iphones">iPhones</Link>
          </div>
        </div>
        <HeroSlides slides={slides} />
      </section>

      {categories.length ? (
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
        <Band eyebrow="JUST IN" title="New arrivals." href="/shop?sort=newest"><ProductGrid products={newArrivals} /></Band>
      ) : null}

      {settings.show_best_sellers && bestSellers.length ? (
        <Band eyebrow="MOST WANTED" title="Best sellers." href="/shop?sort=popularity"><ProductGrid products={bestSellers} /></Band>
      ) : null}

      {settings.show_iphones && iphones.length ? (
        <Band eyebrow="PRE-OWNED TECH" title="Featured iPhones." href="/category/iphones"><ProductGrid products={iphones} /></Band>
      ) : null}

      {settings.show_shoes && shoes.length ? (
        <Band eyebrow="ON THE FLOOR" title="Shoes." href="/category/shoes"><ProductGrid products={shoes} /></Band>
      ) : null}

      {settings.show_clothing && clothing.length ? (
        <Band eyebrow="WARDROBE" title="Clothing." href="/category/clothing"><ProductGrid products={clothing} /></Band>
      ) : null}

      {banner ? (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="relative min-h-[320px] overflow-hidden rounded-[24px] bg-charcoal text-paper">
            <Image src={banner.banner_image_url!} alt={banner.banner_title ?? "Shop promotion"} fill sizes="(min-width: 1280px) 1152px, 100vw" className="object-cover opacity-70" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/40 to-transparent" />
            <div className="relative flex min-h-[320px] max-w-xl flex-col justify-end p-7 sm:p-10">
              {banner.banner_eyebrow ? <p className="text-xs font-semibold tracking-[.18em] text-sand">{banner.banner_eyebrow}</p> : null}
              <h2 className="mt-2 font-display text-4xl">{banner.banner_title}</h2>
              {banner.banner_href ? (
                <Link href={banner.banner_href} className="mt-5 w-fit rounded-full bg-paper px-5 py-3 text-sm font-semibold text-ink">
                  {banner.banner_cta_label || "See the edit"}
                </Link>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 rounded-[24px] bg-sand p-7 md:grid-cols-4">
          <p><strong className="block font-display text-xl">Selected pieces</strong><span className="text-sm text-stone">First-grade finds, chosen carefully.</span></p>
          <p><strong className="block font-display text-xl">Plain condition notes</strong><span className="text-sm text-stone">What we see is what we say.</span></p>
          <p><strong className="block font-display text-xl">Order by WhatsApp</strong><span className="text-sm text-stone">Saved before your message opens.</span></p>
          <p><strong className="block font-display text-xl">Across Malawi</strong><span className="text-sm text-stone">Delivery arranged with the shop.</span></p>
        </div>
      </section>

      {!categories.length && !bestSellers.length ? (
        <section className="mx-auto max-w-3xl px-4 pb-8 text-center sm:px-6">
          <p className="font-display text-4xl">The floor is being stocked.</p>
          <p className="mt-3 text-stone">New finds appear here as soon as the shop adds them, with honest condition notes on every piece.</p>
        </section>
      ) : null}
    </>
  );
}
