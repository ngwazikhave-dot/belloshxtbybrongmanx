"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { StoreProductCard } from "@/components/products/store-product-card";
import type { StoreProduct } from "@/lib/catalog-types";

export function ProductRail({
  eyebrow,
  title,
  href,
  products,
}: {
  eyebrow: string;
  title: string;
  href: string;
  products: StoreProduct[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  if (!products.length) return null;

  const scrollOneTile = (direction: -1 | 1) => {
    const track = trackRef.current;
    const firstTile = track?.firstElementChild as HTMLElement | null;
    if (!track || !firstTile) return;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap || "0") || 0;
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    track.scrollBy({ left: direction * (firstTile.getBoundingClientRect().width + gap), behavior });
  };

  return (
    <section className="product-rail py-14 sm:py-20" aria-labelledby={`rail-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative mb-7 min-h-16 text-center sm:mb-9">
          <p className="section-kicker">{eyebrow}</p>
          <h2 id={`rail-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="mt-2 font-display text-3xl italic leading-tight text-[#16324A] sm:text-4xl">
            {title}
          </h2>
          <Link href={href} className="mt-2 inline-block text-[10px] font-medium uppercase tracking-[.18em] text-[#16324A] underline underline-offset-4 sm:absolute sm:right-0 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2">
            View all
          </Link>
          <div className="mt-4 flex justify-center gap-2 sm:absolute sm:right-0 sm:top-0 sm:mt-0">
            <button type="button" onClick={() => scrollOneTile(-1)} aria-label={`Scroll ${title} left`} className="grid h-10 w-10 place-items-center border border-[#D3E6F4] bg-white text-[#16324A] transition-colors hover:bg-[#E8F4FC] focus-visible:bg-[#E8F4FC]">
              <ArrowLeft size={15} strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => scrollOneTile(1)} aria-label={`Scroll ${title} right`} className="grid h-10 w-10 place-items-center border border-[#D3E6F4] bg-white text-[#16324A] transition-colors hover:bg-[#E8F4FC] focus-visible:bg-[#E8F4FC]">
              <ArrowRight size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
      <div ref={trackRef} className="product-rail-track flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:gap-4 sm:px-6 lg:px-[max(2rem,calc((100vw-80rem)/2))]" role="group" aria-label={title} tabIndex={0}>
        {products.map((product, index) => (
          <div key={product.id} className="w-[74vw] shrink-0 snap-start sm:w-[74vw] md:w-[28vw] xl:w-[min(19vw,19rem)]">
            <StoreProductCard product={product} priority={index < 2} layout="rail" />
          </div>
        ))}
      </div>
    </section>
  );
}
