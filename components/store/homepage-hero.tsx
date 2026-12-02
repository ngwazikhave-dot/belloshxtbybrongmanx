"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReducedMotion } from "@/components/store/use-reduced-motion";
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
  const [interactionPaused, setInteractionPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const active = slides[index];
  const imageAlt = active?.alt || "BELLO$HXT campaign";
  const title = active?.title?.trim() || settings.homepage_hero_title;
  const subtitle = active?.subtitle?.trim() || settings.tagline;
  const href = safeHref(active?.href) || safeHref(settings.homepage_hero_cta_href) || "/shop";
  const canAdvance = slides.length > 1;
  const paused = interactionPaused || reducedMotion;

  useEffect(() => {
    if (!canAdvance || paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [canAdvance, paused, slides.length]);

  const move = (direction: -1 | 1) => {
    if (!canAdvance) return;
    setIndex((current) => (current + direction + slides.length) % slides.length);
  };

  return (
    <section
      className="home-hero border-b border-[#D3E6F4] bg-[#F4FAFE]"
      aria-label="Featured BELLO$HXT campaigns"
      aria-roledescription="carousel"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocusCapture={() => setInteractionPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteractionPaused(false);
      }}
    >
      <div className="grid min-h-[70svh] grid-cols-1 lg:grid-cols-[minmax(0,1.7fr)_minmax(20rem,.9fr)]">
        <div className="relative min-h-[46svh] overflow-hidden bg-[#E8F4FC] sm:min-h-[54svh] lg:min-h-[70svh]">
          {slides.length ? slides.map((slide, slideIndex) => (
            <Image
              key={slide.id}
              src={slide.image_url}
              alt={slideIndex === index ? slide.alt : ""}
              fill
              priority={slideIndex === 0}
              sizes="(min-width: 1024px) 66vw, 100vw"
              aria-hidden={slideIndex !== index}
              className={`object-contain transition-opacity duration-[600ms] ease-in-out ${slideIndex === index ? "opacity-100" : "opacity-0"}`}
            />
          )) : (
            <Image src={fallbackImage} alt={imageAlt} fill priority sizes="(min-width: 1024px) 66vw, 100vw" className="object-contain" />
          )}

          {canAdvance ? (
            <>
              <div className="absolute inset-x-0 bottom-0 z-10 h-1 bg-white/75" aria-hidden="true">
                <span
                  key={`${index}-${paused}`}
                  className="hero-slide-progress block h-full bg-[#3D8FD4]"
                  data-running={!paused}
                  data-paused={interactionPaused}
                />
              </div>
              <div className="absolute inset-x-3 bottom-5 z-20 flex items-center justify-between sm:inset-x-6">
                <button type="button" onClick={() => move(-1)} aria-label="Previous campaign" className="grid h-10 w-10 place-items-center border border-[#D3E6F4] bg-white/95 text-[#16324A] transition-colors hover:bg-[#E8F4FC] focus-visible:bg-[#E8F4FC]">
                  <ArrowLeft size={17} strokeWidth={1.5} />
                </button>
                <div className="flex items-center gap-2" aria-label={`Campaign ${index + 1} of ${slides.length}`}>
                  {slides.map((slide, slideIndex) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setIndex(slideIndex)}
                      aria-label={`Show campaign ${slideIndex + 1}`}
                      aria-current={slideIndex === index ? "true" : undefined}
                      className={`h-2 w-2 rounded-full border border-[#3D8FD4] transition-colors ${slideIndex === index ? "bg-[#3D8FD4]" : "bg-white/90"}`}
                    />
                  ))}
                </div>
                <button type="button" onClick={() => move(1)} aria-label="Next campaign" className="grid h-10 w-10 place-items-center border border-[#D3E6F4] bg-white/95 text-[#16324A] transition-colors hover:bg-[#E8F4FC] focus-visible:bg-[#E8F4FC]">
                  <ArrowRight size={17} strokeWidth={1.5} />
                </button>
              </div>
            </>
          ) : null}
        </div>

        <div className="flex items-center border-t border-[#D3E6F4] bg-[#F4FAFE]/95 p-5 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
          <div className="w-full border border-[#D3E6F4] bg-white/95 p-6 sm:p-8 lg:p-10">
            <p className="section-kicker text-[#3D8FD4]">{settings.homepage_hero_eyebrow}</p>
            <h1 className="mt-4 font-display text-[clamp(2.6rem,5.3vw,5.2rem)] italic leading-[.96] tracking-[-.035em] text-[#16324A]">
              {title}
            </h1>
            {subtitle ? <p className="mt-4 max-w-md text-sm leading-6 text-[#5C7A90] sm:text-base">{subtitle}</p> : null}
            <Link href={href} className="editorial-pill mt-7 inline-flex min-h-12 items-center justify-center border border-[#3D8FD4] bg-[#3D8FD4] px-7 text-[10px] font-semibold uppercase tracking-[.18em] text-white transition-colors">
              {settings.homepage_hero_cta_label || "Shop the edit"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
