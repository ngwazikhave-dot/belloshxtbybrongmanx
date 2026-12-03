"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { HomepageSlide } from "@/lib/catalog-types";

/**
 * A draggable, snapping carousel with a soft "liquid" squeeze: the focused
 * card sits flat and full size while its neighbours lean away and shrink.
 *
 * The API mirrors the FlexCarousel brief. `preset`, `intro`, `dispersion`
 * and `autoplay` are honoured; `captureWheel` is off by default so the page
 * keeps its normal scroll.
 */
export type FlexCarouselItem = HomepageSlide;

export type FlexCarouselProps = {
  items: FlexCarouselItem[];
  preset?: "liquid" | "flat" | "coverflow";
  intro?: "rise" | "fade" | "none";
  cardHeight?: number;
  gap?: number;
  squeeze?: number;
  focusOnClick?: boolean;
  captions?: boolean;
  autoplay?: boolean;
  captureWheel?: boolean;
  dispersion?: number;
  onSelect?: (index: number) => void;
  className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function FlexCarousel({
  items,
  preset = "liquid",
  intro = "rise",
  cardHeight = 480,
  gap = 16,
  squeeze = 0.86,
  focusOnClick = true,
  captions = true,
  autoplay = false,
  captureWheel = false,
  dispersion = 1,
  onSelect,
  className = "",
}: FlexCarouselProps) {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState({ width: 0, card: 0 });
  const [drag, setDrag] = useState<number | null>(null);
  const suppressClick = useRef(false);
  const pointer = useRef({ id: -1, startX: 0, startOffset: 0, x: 0, time: 0, velocity: 0 });

  const cardWidth = size.card;

  // Measure the viewport and derive the card width from it, so the same
  // markup works from 320 px to a 1440 px desktop.
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      const card = clamp(width < 640 ? width * 0.82 : width * 0.62, 240, 760);
      setSize({ width, card });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const step = cardWidth + gap;
  const snapFor = useCallback(
    (target: number) => (size.width && step ? (size.width - cardWidth) / 2 - target * step : 0),
    [size.width, cardWidth, step],
  );
  const base = snapFor(index);
  const offset = drag ?? base;

  const settle = useCallback(
    (target: number) => {
      const next = clamp(target, 0, items.length - 1);
      setIndex(next);
    },
    [items.length],
  );

  const go = useCallback(
    (next: number) => {
      settle(next);
      root.current?.focus({ preventScroll: true });
    },
    [settle],
  );

  useEffect(() => {
    onSelect?.(index);
  }, [index, onSelect]);

  useEffect(() => {
    if (!autoplay || items.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoplay, items.length]);

  // Wheel capture is opt-in: by default the page scrolls as usual.
  useEffect(() => {
    if (!captureWheel) return;
    const element = viewport.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) < Math.abs(event.deltaY)) return;
      event.preventDefault();
      setIndex((current) => clamp(current + Math.sign(event.deltaX), 0, items.length - 1));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [captureWheel, items.length]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    pointer.current = {
      id: event.pointerId,
      startX: event.clientX,
      startOffset: base,
      x: event.clientX,
      time: performance.now(),
      velocity: 0,
    };
    setDrag(base);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = pointer.current;
    if (state.id !== event.pointerId) return;
    const now = performance.now();
    const delta = event.clientX - state.x;
    const elapsed = Math.max(1, now - state.time);
    state.velocity = delta / elapsed;
    state.x = event.clientX;
    state.time = now;
    const raw = state.startOffset + (event.clientX - state.startX);
    if (Math.abs(event.clientX - state.startX) > 6) suppressClick.current = true;
    // A little resistance past the ends.
    const min = snapFor(items.length - 1);
    const over = raw > base ? raw - base : raw < min ? raw - min : 0;
    setDrag(over ? raw - over * 0.45 : raw);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointer.current.id !== event.pointerId) return;
    const flick = pointer.current.velocity;
    const moved = Math.abs(event.clientX - pointer.current.startX);
    pointer.current.id = -1;
    setDrag(null);
    if (suppressClick.current) window.setTimeout(() => { suppressClick.current = false; }, 80);
    if (moved < 6 && focusOnClick) return;
    const resting = offset + -flick * 180;
    const target = ((size.width - cardWidth) / 2 - resting) / (step || 1);
    settle(Math.round(target));
  };

  if (!items.length) return null;

  return (
    <div
      ref={root}
      className={`flex-carousel relative ${className}`.trim()}
      data-preset={preset}
      data-intro={intro}
      role="region"
      aria-roledescription="carousel"
      aria-label="Homepage highlights"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(index - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          go(index + 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          go(0);
        } else if (event.key === "End") {
          event.preventDefault();
          go(items.length - 1);
        }
      }}
    >
      <div
        ref={viewport}
        className="flex-carousel-viewport relative touch-pan-y overflow-hidden rounded-[20px] select-none"
        style={{ height: cardHeight, perspective: "1400px" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (suppressClick.current) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}
      >
        <div
          ref={track}
          className="flex-carousel-track flex h-full items-center will-change-transform"
          style={{
            gap,
            transform: `translate3d(${offset}px, 0, 0)`,
            transition: drag === null ? "transform 520ms cubic-bezier(.22,1,.36,1)" : "none",
          }}
        >
          {items.map((item, itemIndex) => {
            const distance = clamp(Math.abs(itemIndex - index), 0, 3);
            const scale = itemIndex === index ? 1 : Math.max(0.62, squeeze - (distance - 1) * 0.08);
            const shift = clamp(index - itemIndex, -2, 2);
            const lean = preset === "flat" ? 0 : shift * 8;
            const blur = preset === "liquid" ? distance * 0.9 * dispersion : 0;
            const card = (
              <div className="flex-carousel-card relative h-full w-full overflow-hidden rounded-[20px] bg-ink">
                <Image
                  src={item.image_url}
                  alt={item.alt}
                  fill
                  priority={itemIndex < 2}
                  sizes="(min-width: 1024px) 62vw, 82vw"
                  className="object-cover"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/5 to-transparent" />
                {captions && (item.title || item.subtitle) ? (
                  <div className="absolute inset-x-0 bottom-0 p-5 text-paper sm:p-8">
                    {item.title ? <p className="font-display text-2xl sm:text-4xl">{item.title}</p> : null}
                    {item.subtitle ? <p className="mt-2 max-w-lg text-sm text-paper/85">{item.subtitle}</p> : null}
                    {item.href ? (
                      <span className="mt-4 inline-flex min-h-10 items-center rounded-full bg-paper/15 px-4 text-xs font-semibold uppercase tracking-[.14em] text-paper backdrop-blur">
                        Shop now
                      </span>
                    ) : null}
                  </div>
                ) : null}
                {itemIndex === index ? (
                  <span className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-paper/15" aria-hidden="true" />
                ) : null}
              </div>
            );
            const common = {
              className: "flex-carousel-slide block h-full shrink-0 overflow-hidden rounded-[20px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass",
              style: {
                width: cardWidth || "82vw",
                transform: `scale(${scale}) rotateY(${lean}deg)`,
                filter: blur ? `blur(${blur}px)` : undefined,
                opacity: distance > 2 ? 0.4 : 1,
                zIndex: 10 - distance,
                transition: drag === null ? "transform 520ms cubic-bezier(.22,1,.36,1), filter 520ms, opacity 520ms" : "none",
              } as React.CSSProperties,
              "aria-hidden": itemIndex === index ? undefined : true,
              "aria-label": `${itemIndex + 1} of ${items.length}`,
            };

            if (!item.href) {
              return (
                <div key={item.id} {...common} role="group" aria-roledescription="slide">
                  {card}
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                {...common}
                role="group"
                aria-roledescription="slide"
                onClick={(event) => {
                  if (itemIndex !== index && focusOnClick) {
                    event.preventDefault();
                    go(itemIndex);
                  }
                }}
              >
                {card}
              </Link>
            );
          })}
        </div>
      </div>

      {items.length > 1 ? (
        <>
          <div className="mt-4 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex gap-1.5" role="tablist" aria-label="Choose a highlight">
              {items.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={itemIndex === index}
                  aria-label={`Go to highlight ${itemIndex + 1}`}
                  onClick={() => go(itemIndex)}
                  className={`h-2.5 rounded-full transition-all ${itemIndex === index ? "w-7 bg-ink" : "w-2.5 bg-ink/25 hover:bg-ink/40"}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous highlight"
                disabled={index === 0}
                onClick={() => go(index - 1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 text-ink disabled:opacity-30"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Next highlight"
                disabled={index === items.length - 1}
                onClick={() => go(index + 1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 text-ink disabled:opacity-30"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {items[index]?.title || `Highlight ${index + 1}`}
          </p>
        </>
      ) : null}
    </div>
  );
}
