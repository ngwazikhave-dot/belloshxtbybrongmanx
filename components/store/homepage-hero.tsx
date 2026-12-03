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

export function HomepageHero({ slides, settings }: { slides: HomepageSlide[]; settings: StoreSettings }) {
  const [index, setIndex] = useState(0);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const active = slides[index];
  const title = active?.title?.trim() || settings.homepage_hero_title;
  const subtitle = active?.subtitle?.trim() || settings.tagline;
  const href = safeHref(active?.href) || safeHref(settings.homepage_hero_cta_href) || "/shop";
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
      className="home-hero border-b border-sand bg-paper"
      aria-label="Featured BELLO$HXT campaigns"
      aria-roledescription="carousel"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocusCapture={() => setInteractionPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteractionPaused(false);
      }}
    >
      <div className="grid min-h-[min(78svh,860px)] grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(24rem,.9fr)]">
        <div className="relative min-h-[55svh] overflow-hidden bg-card sm:min-h-[64svh] lg:min-h-[min(78svh,860px)]">
          {slides.length ? slides.map((slide, slideIndex) => (
            <Image
              key={slide.id}
              src={slide.image_url}
              alt={slideIndex === index ? slide.alt : ""}
              fill
              priority={slideIndex === 0}
              sizes="(min-width: 1024px) 62vw, 100vw"
              aria-hidden={slideIndex !== index}
              className={`object-cover transition-opacity duration-500 ${slideIndex === index ? "opacity-100" : "opacity-0"}`}
            />
          )) : (
            <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 lg:p-12" aria-hidden="true">
              <span className="font-display text-[clamp(3rem,10vw,9rem)] font-semibold leading-[.78] tracking-[-.045em] text-paper/25">B$HXT</span>
              <span className="font-display text-[clamp(2rem,5vw,5rem)] font-semibold uppercase leading-[.82] tracking-[-.025em] text-paper">A better find<br />is out there.</span>
            </div>
          )}

          {canAdvance ? (
            <>
              <div className="absolute inset-x-0 bottom-0 z-10 h-1 bg-black/35" aria-hidden="true">
                <span key={`${index}-${paused}`} className="hero-slide-progress block h-full bg-brass" data-running={!paused} data-paused={interactionPaused} />
              </div>
              <div className="absolute inset-x-3 bottom-5 z-20 flex items-center justify-between sm:inset-x-6">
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
                      className={`h-2.5 w-2.5 border border-brass ${slideIndex === index ? "bg-brass" : "bg-black/30"}`}
                    />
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
            <h1 className="mt-5 max-w-[10ch] font-display text-[clamp(3.6rem,7vw,7.4rem)] font-semibold uppercase leading-[.82] tracking-[-.035em] text-ink">
              {title}
            </h1>
            {subtitle ? <p className="mt-6 max-w-sm text-sm leading-6 text-stone sm:text-base">{subtitle}</p> : null}
            <Link href={href} className="editorial-pill mt-8 inline-flex min-h-12 items-center justify-center border border-brass bg-brass px-7 text-[10px] font-semibold uppercase tracking-[.18em] text-[#101010]">
              {settings.homepage_hero_cta_label || "Shop the edit"}
            </Link>
            {canAdvance ? <p className="mt-8 text-[9px] uppercase tracking-[.2em] text-stone">{String(index + 1).padStart(2, "0")} <span className="mx-2 text-brass">/</span> {String(slides.length).padStart(2, "0")} · Campaigns</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
