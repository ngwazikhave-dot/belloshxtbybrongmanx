"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReducedMotion } from "@/components/store/use-reduced-motion";
import type { HomepageSlide, StoreSettings } from "@/lib/catalog-types";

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

function sampleEdgeColor(image: HTMLImageElement): string | null {
  try {
    const size = 32;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context || !image.naturalWidth || !image.naturalHeight) return null;
    context.drawImage(image, 0, 0, size, size);
    const pixels = context.getImageData(0, 0, size, size).data;
    const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
    const add = (x: number, y: number) => {
      const offset = (y * size + x) * 4;
      if (pixels[offset + 3] < 192) return;
      const r = pixels[offset];
      const g = pixels[offset + 1];
      const b = pixels[offset + 2];
      const key = [r, g, b].map((channel) => Math.round(channel / 16)).join(",");
      const bucket = buckets.get(key) ?? { r: 0, g: 0, b: 0, count: 0 };
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      bucket.count += 1;
      buckets.set(key, bucket);
    };
    for (let point = 0; point < size; point += 2) {
      add(point, 0);
      add(point, size - 1);
      add(0, point);
      add(size - 1, point);
    }
    const dominant = [...buckets.values()].sort((left, right) => right.count - left.count)[0];
    if (!dominant) return null;
    return `rgb(${Math.round(dominant.r / dominant.count)}, ${Math.round(dominant.g / dominant.count)}, ${Math.round(dominant.b / dominant.count)})`;
  } catch {
    return null;
  }
}

export function HomepageHero({ slides, settings }: { slides: HomepageSlide[]; settings: StoreSettings }) {
  const [index, setIndex] = useState(0);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [slideBackgrounds, setSlideBackgrounds] = useState<Record<string, string>>({});
  const reducedMotion = useReducedMotion();
  const active = slides[index];
  const title = active?.title?.trim() || settings.homepage_hero_title;
  const subtitle = active?.subtitle?.trim() || settings.tagline;
  const href = safeHref(active?.href) || safeHref(settings.homepage_hero_cta_href) || "/shop";
  const configuredCtaLabel = settings.homepage_hero_cta_label?.trim();
  const ctaLabel = !configuredCtaLabel || /^shop the edit$/i.test(configuredCtaLabel) ? "Shop Fits" : configuredCtaLabel;
  const canAdvance = slides.length > 1;
  const paused = interactionPaused || reducedMotion;

  useEffect(() => {
    if (!canAdvance || paused) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [canAdvance, paused, slides.length]);

  const move = (direction: -1 | 1) => {
    if (!canAdvance) return;
    setIndex((current) => (current + direction + slides.length) % slides.length);
  };

  return (
    <section
      className="home-hero overflow-hidden rounded-[20px] border-b border-sand bg-paper"
      aria-label="Featured BELLO$HXT campaigns"
      aria-roledescription="carousel"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocusCapture={() => setInteractionPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteractionPaused(false);
      }}
    >
      <div className="grid grid-cols-1 lg:min-h-[min(78svh,860px)] lg:grid-cols-[minmax(0,1.55fr)_minmax(24rem,.9fr)]">
        <div
          className="relative aspect-[4/3] w-full min-w-0 overflow-hidden bg-card lg:aspect-auto lg:min-h-[min(78svh,860px)]"
          style={{ backgroundColor: active ? slideBackgrounds[active.id] : undefined }}
        >
          {slides.length ? slides.map((slide, slideIndex) => (
            <div
              key={slide.id}
              aria-hidden={slideIndex !== index}
              className={`pointer-events-none absolute inset-x-0 top-0 bottom-14 transition-opacity duration-500 lg:inset-0 ${slideIndex === index ? "opacity-100" : "opacity-0"}`}
              style={{ backgroundColor: slideBackgrounds[slide.id] }}
            >
              <Image
                src={slide.image_url}
                alt={slideIndex === index ? slide.alt : ""}
                fill
                priority={slideIndex === 0}
                sizes="(min-width: 1024px) 62vw, 100vw"
                onLoad={(event) => {
                  const color = sampleEdgeColor(event.currentTarget);
                  if (color) setSlideBackgrounds((current) => ({ ...current, [slide.id]: color }));
                }}
                className="object-contain object-center lg:object-cover"
              />
            </div>
          )) : (
            <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 lg:p-12" aria-hidden="true">
              <span className="font-display text-[clamp(3rem,10vw,9rem)] font-semibold leading-[.78] tracking-[-.045em] text-[#F4F1E8]/25">B$HXT</span>
              <span className="font-display text-[clamp(2rem,5vw,5rem)] font-semibold uppercase leading-[.82] tracking-[-.025em] text-[#F4F1E8]">A better find<br />is out there.</span>
            </div>
          )}

          {canAdvance ? (
            <>
              <div className="absolute inset-x-3 bottom-1 z-20 flex items-center justify-between sm:inset-x-6 lg:bottom-5">
                <button type="button" onClick={() => move(-1)} aria-label="Previous campaign" className="grid h-11 w-11 place-items-center border border-paper/50 bg-black/60 text-paper transition-colors hover:border-brass hover:text-brass">
                  <ArrowLeft size={18} strokeWidth={1.5} />
                </button>
                <div className="flex items-center gap-2" aria-label={`Campaign ${index + 1} of ${slides.length}`}>
                  {slides.map((slide, slideIndex) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setIndex(slideIndex)}
                      aria-label={`Show campaign ${slideIndex + 1}`}
                      aria-current={slideIndex === index ? "true" : undefined}
                      className="grid h-11 w-11 place-items-center"
                    >
                      <span aria-hidden className={`h-2.5 w-2.5 border border-brass ${slideIndex === index ? "bg-brass" : "bg-black/30"}`} />
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => move(1)} aria-label="Next campaign" className="grid h-11 w-11 place-items-center border border-paper/50 bg-black/60 text-paper transition-colors hover:border-brass hover:text-brass">
                  <ArrowRight size={18} strokeWidth={1.5} />
                </button>
              </div>
            </>
          ) : null}
        </div>

        <div className="flex items-center border-t border-sand bg-paper p-5 sm:p-8 lg:border-l lg:border-t-0 lg:p-10 xl:p-14">
          <div className="w-full">
            <p className="section-kicker text-brass">{active?.alt ? settings.homepage_hero_eyebrow : settings.homepage_hero_eyebrow}</p>
            <h1 className="mt-5 max-w-[10ch] font-display text-[clamp(2.8rem,7vw,7.4rem)] font-semibold uppercase leading-[.82] tracking-[-.035em] text-ink">
              {title}
            </h1>
            {subtitle ? <p className="mt-6 max-w-sm text-sm leading-6 text-stone sm:text-base">{subtitle}</p> : null}
            <Link href={href} className="editorial-pill mt-8 inline-flex min-h-12 w-full items-center justify-center border border-brass bg-brass px-7 text-[10px] font-semibold uppercase tracking-[.18em] text-[#101010] lg:w-auto">
              {ctaLabel}
            </Link>
            {canAdvance ? <p className="mt-8 text-[9px] uppercase tracking-[.2em] text-stone">{String(index + 1).padStart(2, "0")} <span className="mx-2 text-brass">/</span> {String(slides.length).padStart(2, "0")} · Campaigns</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
