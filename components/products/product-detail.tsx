"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { SoapBubbleButton } from "@/components/soap-bubble";
import { formatMWK } from "@/lib/money";
import {
  productConditionLabel,
  productPrimaryImage,
  type StoreProduct,
} from "@/lib/catalog-types";

const specLabels: Record<string, string> = {
  model: "Model",
  storage: "Storage",
  colour: "Colour",
  battery_health: "Battery health",
  network_status: "Network / SIM",
  physical_condition: "Physical condition",
  included_accessories: "Included accessories",
  disclosed_defects: "Disclosed defects",
};

const measurementLabels: Record<string, string> = {
  chest: "Chest",
  length: "Length",
  shoulder: "Shoulder",
  inseam: "Inseam",
  waist: "Waist",
  rise: "Rise",
};

function labelFor(key: string, dictionary: Record<string, string>) {
  return dictionary[key] ?? key.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function ProductDetail({ product }: { product: StoreProduct }) {
  const { addLine, drawerOpen } = useCart();
  const variants = product.product_variants;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);

  const selected = useMemo(() => variants.find((variant) => variant.id === selectedId) ?? null, [selectedId, variants]);
  const sizes = useMemo(() => [...new Set(variants.map((variant) => variant.size).filter(Boolean))] as string[], [variants]);
  const colours = useMemo(() => [...new Set(variants.map((variant) => variant.colour).filter(Boolean))] as string[], [variants]);
  const images = product.product_images;
  const mainImage = selected?.image_url ? { image_url: selected.image_url, alt: product.name } : images[index] ?? productPrimaryImage(product);
  const unitPrice = selected?.price_override ?? product.price;
  const stock = selected ? selected.stock_quantity : variants.length ? 0 : product.stock_quantity;
  const needsChoice = variants.length > 0 && !selected;

  const chooseSize = (size: string) => {
    const match =
      variants.find((variant) => variant.size === size && variant.colour === selected?.colour) ??
      variants.find((variant) => variant.size === size);
    if (match) setSelectedId(match.id);
  };

  const chooseColour = (colour: string) => {
    const match =
      variants.find((variant) => variant.colour === colour && variant.size === selected?.size) ??
      variants.find((variant) => variant.colour === colour);
    if (match) setSelectedId(match.id);
  };

  const add = () => {
    if (needsChoice) {
      toast("Choose a size first");
      return;
    }
    const maxStock = selected ? selected.stock_quantity : product.stock_quantity;
    if (maxStock <= 0) return;
    const added = addLine({ productId: product.id, variantId: selected?.id ?? null, quantity: 1 }, maxStock);
    if (added) toast.success("Added to bag");
    else toast("Only " + maxStock + " left");
  };

  const specs = Object.entries(product.specifications).filter(([, value]) => value !== null && value !== "" && value !== undefined);
  if (product.category?.slug === "iphones") {
    for (const key of ["battery_health", "network_status", "included_accessories", "disclosed_defects"]) {
      if (!specs.some(([existing]) => existing === key)) specs.push([key, "Not stated"]);
    }
  }
  const measurements = Object.entries(product.measurements).filter(([, value]) => value !== null && value !== "" && value !== undefined);

  const swipe = (direction: "next" | "prev") => {
    if (images.length < 2) return;
    setIndex((current) => (direction === "next" ? (current + 1) % images.length : (current - 1 + images.length) % images.length));
  };

  const stockLabel = needsChoice
    ? "Select an option"
    : stock === 0
      ? "Sold — we’ll keep an eye out for another."
      : stock <= 3
        ? `Only ${stock} left`
        : "In stock";

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8 pb-28 sm:px-6 lg:px-8 lg:pb-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-sand"
              onTouchStart={(event) => setTouchX(event.touches[0]?.clientX ?? null)}
              onTouchEnd={(event) => {
                if (touchX === null) return;
                const delta = (event.changedTouches[0]?.clientX ?? touchX) - touchX;
                if (Math.abs(delta) > 40) swipe(delta < 0 ? "next" : "prev");
                setTouchX(null);
              }}
            >
              {mainImage ? (
                <Image src={mainImage.image_url} alt={mainImage.alt || product.name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
              ) : (
                <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,#fffaf0,transparent_45%),#e6dccb]" aria-hidden />
              )}
              {images.length > 1 ? (
                <>
                  <button type="button" onClick={() => swipe("prev")} aria-label="Previous image" className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-paper/90">
                    <ChevronLeft size={18} />
                  </button>
                  <button type="button" onClick={() => swipe("next")} aria-label="Next image" className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-paper/90">
                    <ChevronRight size={18} />
                  </button>
                  <span className="absolute bottom-3 right-3 rounded-full bg-ink/80 px-3 py-1 text-xs text-paper">
                    {index + 1} / {images.length}
                  </span>
                </>
              ) : null}
            </div>
            {images.length > 1 ? (
              <div className="mt-3 hidden grid-cols-5 gap-2 sm:grid">
                {images.map((image, imageIndex) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setIndex(imageIndex)}
                    className={`relative aspect-square overflow-hidden rounded-xl border ${imageIndex === index ? "border-ink" : "border-sand"}`}
                    aria-label={`Show image ${imageIndex + 1}`}
                  >
                    <Image src={image.image_url} alt={image.alt || `${product.name} image ${imageIndex + 1}`} fill sizes="96px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="py-2">
            <p className="text-xs font-semibold tracking-[.18em] text-brass">{product.category?.name?.toUpperCase() ?? "FIND"}</p>
            <h1 className="mt-3 font-display text-5xl leading-none">{product.name}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <p className="font-medium tabular-nums">{formatMWK(unitPrice)}</p>
              {product.original_price && product.original_price > unitPrice ? (
                <p className="text-sm text-sale">Was <span className="line-through">{formatMWK(product.original_price)}</span></p>
              ) : null}
              <span className="rounded-full border border-sand px-3 py-1 text-xs text-stone">{productConditionLabel(product)}</span>
              {product.verified_authentic ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-brass/40 px-3 py-1 text-xs text-brass">
                  <ShieldCheck size={13} aria-hidden /> Authenticity checked by the shop
                </span>
              ) : null}
            </div>

            {sizes.length ? (
              <fieldset className="mt-8">
                <legend className="text-sm font-medium">Choose size</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => chooseSize(size)}
                      className={`min-h-11 min-w-11 rounded-xl border px-3 text-sm ${selected?.size === size ? "border-ink bg-ink text-paper" : "border-sand"}`}
                      aria-pressed={selected?.size === size}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {colours.length > 1 ? (
              <fieldset className="mt-6">
                <legend className="text-sm font-medium">Colour</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {colours.map((colour) => (
                    <button
                      key={colour}
                      type="button"
                      onClick={() => chooseColour(colour)}
                      className={`min-h-11 rounded-xl border px-3 text-sm ${selected?.colour === colour ? "border-ink bg-ink text-paper" : "border-sand"}`}
                      aria-pressed={selected?.colour === colour}
                    >
                      {colour}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            <p className="mt-6 text-sm">{stockLabel}</p>

            <SoapBubbleButton
              type="button"
              onClick={add}
              disabled={needsChoice || stock <= 0}
              className="mt-5 hidden min-h-12 w-full px-5 text-sm font-semibold lg:block"
            >
              {stock <= 0 && !needsChoice ? "Sold" : `Add to bag · ${formatMWK(unitPrice)}`}
            </SoapBubbleButton>

            <div className="mt-9 whitespace-pre-line border-t border-sand pt-6 leading-7 text-stone">{product.description}</div>

            {measurements.length ? (
              <div className="mt-6 border-t border-sand pt-5">
                <h2 className="font-display text-2xl">Measurements</h2>
                <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
                  {measurements.map(([key, value]) => (
                    <div key={key} className="contents">
                      <dt className="text-stone">{labelFor(key, measurementLabels)}</dt>
                      <dd>{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}

            {specs.length ? (
              <div className="mt-6 border-t border-sand pt-5">
                <h2 className="font-display text-2xl">Details</h2>
                <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
                  {specs.map(([key, value]) => (
                    <div key={key} className="contents">
                      <dt className="text-stone">{labelFor(key, specLabels)}</dt>
                      <dd>{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className={`fixed inset-x-0 bottom-0 z-20 border-t border-sand bg-paper/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden ${drawerOpen ? "hidden" : ""}`}>
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{product.name}</p>
            <p className="text-sm tabular-nums">{formatMWK(unitPrice)}</p>
          </div>
          <SoapBubbleButton
            type="button"
            onClick={add}
            disabled={needsChoice || stock <= 0}
            className="min-h-12 px-5 text-sm font-semibold"
          >
            {stock <= 0 && !needsChoice ? "Sold" : needsChoice ? "Choose size" : "Add to bag"}
          </SoapBubbleButton>
        </div>
      </div>
    </>
  );
}
