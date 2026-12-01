"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { HomepageSlide, StoreSettings } from "@/lib/catalog-types";

const fallbackImage = "/branding/landing-dusk.webp";

function safeHref(value: string | null | undefined) {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function HomepageHero({ slides, settings }: { slides: HomepageSlide[]; settings: StoreSettings }) {
  const [index, setIndex] = useState(0);
  const active = slides[index];
  const imageUrl = active?.image_url || fallbackImage;
  const imageAlt = active?.alt || "BELLO$HXT editorial campaign";
  const title = active?.title?.trim() || settings.homepage_hero_title;
  const subtitle = active?.subtitle?.trim() || "Carefully selected finds, in Lilongwe.";
  const href = safeHref(active?.href) || safeHref(settings.homepage_hero_cta_href) || "/shop";

  const move = (direction: -1 | 1) => {
    if (slides.length < 2) return;
    setIndex((current) => (current + direction + slides.length) % slides.length);
  };

  return (
    <section className="relative isolate flex h-[70svh] min-h-[30rem] max-h-[54rem] items-center justify-center overflow-hidden bg-[#292723] text-white" aria-label="Featured BELLO$HXT campaign">
      <Image key={imageUrl} src={imageUrl} alt={imageAlt} fill priority sizes="100vw" className="object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-black/30" />
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-5 py-20 text-center sm:px-10">
        {settings.homepage_hero_eyebrow ? <p className="inline-flex rounded-full border border-white/70 px-4 py-2 text-[9px] font-medium uppercase tracking-[.22em] sm:text-[10px]">{settings.homepage_hero_eyebrow}</p> : null}
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(3.2rem,10vw,7.5rem)] italic leading-[.9] tracking-[-.045em] text-white">
          {title}
        </h1>
        {active?.subtitle || !slides.length ? <p className="mt-5 max-w-xl text-sm leading-6 text-white/90 sm:text-base">{subtitle}</p> : null}
        <Link href={href} className="editorial-pill mt-7 inline-flex min-h-12 items-center justify-center rounded-full border border-white bg-white px-7 text-[10px] font-semibold uppercase tracking-[.18em] text-ink transition-colors hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white">
          {settings.homepage_hero_cta_label || "Shop the edit"}
        </Link>
      </div>
      {slides.length > 1 ? (
        <div className="absolute inset-x-4 bottom-5 z-20 flex items-center justify-between sm:inset-x-8 sm:bottom-8">
          <button type="button" onClick={() => move(-1)} aria-label="Previous campaign" className="grid h-11 w-11 place-items-center rounded-full border border-white/65 bg-black/10 text-white transition-colors hover:bg-white hover:text-ink focus-visible:bg-white focus-visible:text-ink">
            <ArrowLeft size={17} strokeWidth={1.5} />
          </button>
          <div className="flex items-center gap-2" aria-label={`Campaign ${index + 1} of ${slides.length}`}>
            {slides.map((slide, slideIndex) => (
              <button key={slide.id} type="button" onClick={() => setIndex(slideIndex)} aria-label={`Show campaign ${slideIndex + 1}`} aria-current={slideIndex === index ? "true" : undefined} className={`h-1 transition-all ${slideIndex === index ? "w-8 bg-white" : "w-4 bg-white/50 hover:bg-white/80"}`} />
            ))}
          </div>
          <button type="button" onClick={() => move(1)} aria-label="Next campaign" className="grid h-11 w-11 place-items-center rounded-full border border-white/65 bg-black/10 text-white transition-colors hover:bg-white hover:text-ink focus-visible:bg-white focus-visible:text-ink">
            <ArrowRight size={17} strokeWidth={1.5} />
          </button>
        </div>
      ) : null}
    </section>
  );
}
