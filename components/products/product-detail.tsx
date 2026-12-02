"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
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
  const [quantity, setQuantity] = useState(1);
  const [touchX, setTouchX] = useState<number | null>(null);

  const selected = useMemo(() => variants.find((variant) => variant.id === selectedId) ?? null, [selectedId, variants]);
  const sizes = useMemo(() => [...new Set(variants.map((variant) => variant.size).filter(Boolean))] as string[], [variants]);
  const colours = useMemo(() => [...new Set(variants.map((variant) => variant.colour).filter(Boolean))] as string[], [variants]);
  const images = product.product_images;
  const mainImage = selected?.image_url ? { image_url: selected.image_url, alt: product.name } : images[index] ?? productPrimaryImage(product);
  const cutout = images.find((_, imageIndex) => imageIndex !== index);
  const unitPrice = selected?.price_override ?? product.price;
  const stock = selected ? selected.stock_quantity : variants.length ? 0 : product.stock_quantity;
  const needsChoice = variants.length > 0 && !selected;
  const allSold = variants.length ? variants.every((variant) => variant.stock_quantity <= 0) : product.stock_quantity <= 0;

  const sizeStock = (size: string) =>
    variants
      .filter((variant) => variant.size === size && (!selected?.colour || variant.colour === selected.colour))
      .reduce((total, variant) => total + variant.stock_quantity, 0);

  const colourStock = (colour: string) =>
    variants
      .filter((variant) => variant.colour === colour && (!selected?.size || variant.size === selected.size))
      .reduce((total, variant) => total + variant.stock_quantity, 0);

  const chooseSize = (size: string) => {
    const match =
      variants.find((variant) => variant.size === size && variant.stock_quantity > 0 && (!selected?.colour || variant.colour === selected.colour)) ??
      variants.find((variant) => variant.size === size && variant.stock_quantity > 0) ??
      variants.find((variant) => variant.size === size);
    if (!match || match.stock_quantity <= 0) return;
    setSelectedId(match.id);
    setQuantity(1);
  };

  const chooseColour = (colour: string) => {
    const match =
      variants.find((variant) => variant.colour === colour && variant.stock_quantity > 0 && (!selected?.size || variant.size === selected.size)) ??
      variants.find((variant) => variant.colour === colour && variant.stock_quantity > 0) ??
      variants.find((variant) => variant.colour === colour);
    if (!match || match.stock_quantity <= 0) return;
    setSelectedId(match.id);
    setQuantity(1);
  };

  const add = () => {
    if (allSold) return;
    if (needsChoice) {
      toast("Choose a size first");
      return;
    }
    if (stock <= 0) return;
    const added = addLine({ productId: product.id, variantId: selected?.id ?? null, quantity }, stock);
    if (added) toast.success("Added to cart");
    else toast(`Only ${stock} left`);
  };

  const specs = Object.entries(product.specifications).filter(([, value]) => value !== null && value !== "" && value !== undefined);
  const measurements = Object.entries(product.measurements).filter(([, value]) => value !== null && value !== "" && value !== undefined);

  const swipe = (direction: "next" | "prev") => {
    if (images.length < 2) return;
    setIndex((current) => (direction === "next" ? (current + 1) % images.length : (current - 1 + images.length) % images.length));
  };

  return (
    <>
      <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-2 sm:px-8 lg:pb-16">
        <div className="grid gap-8 lg:grid-cols-[58fr_42fr] lg:gap-10">
          <div className="relative bg-white">
            <div
              className="relative mx-auto aspect-[4/5] w-full max-w-[900px] lg:aspect-[3/4]"
              onTouchStart={(event) => setTouchX(event.touches[0]?.clientX ?? null)}
              onTouchEnd={(event) => {
                if (touchX === null) return;
                const delta = (event.changedTouches[0]?.clientX ?? touchX) - touchX;
                if (Math.abs(delta) > 40) swipe(delta < 0 ? "next" : "prev");
                setTouchX(null);
              }}
            >
              {mainImage ? (
                <Image src={mainImage.image_url} alt={mainImage.alt || product.name} fill priority sizes="(min-width: 1024px) 58vw, 100vw" className="object-contain" />
              ) : (
                <div className="grid h-full place-items-center px-8 text-center">
                  <p className="font-display text-4xl uppercase leading-none">{product.name}</p>
                </div>
              )}
              {cutout && images.length > 1 ? (
                <div className="pointer-events-none absolute left-4 top-8 hidden w-[30%] lg:block">
                  <div className="relative aspect-square">
                    <Image src={cutout.image_url} alt={cutout.alt || product.name} fill sizes="24vw" className="object-contain drop-shadow-[0_20px_30px_rgba(20,19,17,.14)]" />
                  </div>
                </div>
              ) : null}
              {images.length > 1 ? (
                <span className="absolute right-3 top-3 bg-white/90 px-2 py-1 text-[10px] tabular-nums tracking-[.12em] lg:hidden">
                  {index + 1} / {images.length}
                </span>
              ) : null}
            </div>
            {images.length > 1 ? (
              <div className="flex items-center justify-center gap-2 pb-2 lg:hidden">
                {images.map((image, imageIndex) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setIndex(imageIndex)}
                    aria-label={`Show image ${imageIndex + 1}`}
                    aria-current={imageIndex === index}
                    className={`h-1.5 w-6 ${imageIndex === index ? "bg-ink" : "bg-ink/20"}`}
                  />
                ))}
              </div>
            ) : null}
          </div>

          <div className="px-0 lg:sticky lg:top-20 lg:self-start lg:px-2 lg:py-2">
            <div className="mx-auto max-w-[420px] lg:mx-0">
              {product.category ? <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-stone">{product.category.name}</p> : null}
              <h1 className="mt-3 font-display text-[clamp(2rem,5vw,2.9rem)] uppercase leading-[.95] tracking-[-.02em]">{product.name}</h1>
              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <p className="text-lg tabular-nums">{formatMWK(unitPrice)}</p>
                {product.original_price && product.original_price > unitPrice ? (
                  <p className="text-sm text-stone">
                    <span className="sr-only">Previous price </span>
                    <s className="tabular-nums">{formatMWK(product.original_price)}</s>
                  </p>
                ) : null}
              </div>

              {sizes.length ? (
                <fieldset className="mt-8">
                  <legend className="text-sm">Size</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {sizes.map((size) => {
                      const sold = sizeStock(size) <= 0;
                      const active = selected?.size === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => chooseSize(size)}
                          aria-pressed={active}
                          aria-disabled={sold}
                          className={`relative min-h-12 min-w-12 border px-4 text-sm ${
                            sold
                              ? "cursor-not-allowed border-stone/50 text-stone"
                              : active
                                ? "border-[#3D8FD4] shadow-[inset_0_0_0_1px_#3D8FD4]"
                                : "border-stone/60 hover:border-ink"
                          }`}
                        >
                          {size}
                          {sold ? <span aria-hidden className="pointer-events-none absolute left-0 top-1/2 h-px w-full -translate-y-1/2 -rotate-[18deg] bg-stone" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ) : null}

              {colours.length > 1 ? (
                <fieldset className="mt-6">
                  <legend className="text-sm">Colour</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {colours.map((colour) => {
                      const sold = colourStock(colour) <= 0;
                      const active = selected?.colour === colour;
                      return (
                        <button
                          key={colour}
                          type="button"
                          onClick={() => chooseColour(colour)}
                          aria-pressed={active}
                          aria-disabled={sold}
                          className={`relative min-h-12 border px-4 text-sm ${
                            sold
                              ? "cursor-not-allowed border-stone/50 text-stone"
                              : active
                                ? "border-[#3D8FD4] shadow-[inset_0_0_0_1px_#3D8FD4]"
                                : "border-stone/60 hover:border-ink"
                          }`}
                        >
                          {colour}
                          {sold ? <span aria-hidden className="pointer-events-none absolute left-0 top-1/2 h-px w-full -translate-y-1/2 -rotate-[18deg] bg-stone" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ) : null}

              <div className="mt-8 grid grid-cols-[116px_1fr] items-stretch gap-3">
                <div className={`flex h-12 border ${stock <= 0 ? "border-stone/40 text-stone" : "border-ink"}`}>
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    disabled={needsChoice || stock <= 0 || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="grid w-10 place-items-center disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="flex flex-1 items-center justify-center border-x border-current text-sm tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.min(stock, current + 1))}
                    disabled={needsChoice || stock <= 0 || quantity >= stock}
                    aria-label="Increase quantity"
                    className="grid w-10 place-items-center disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={add}
                  disabled={allSold}
                  className="h-12 border border-ink px-3 text-[10px] font-semibold uppercase tracking-[.22em] text-ink transition-colors hover:bg-ink hover:text-white disabled:border-stone/40 disabled:text-stone disabled:hover:bg-transparent"
                >
                  {allSold ? "Sold" : "Add to cart"}
                </button>
              </div>

              <div className="mt-10 border-t border-ink/10 pt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-stone">
                  {productConditionLabel(product)}
                  {product.category ? ` · ${product.category.name}` : ""}
                </p>
                {product.verified_authentic ? (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-brass">
                    <ShieldCheck size={14} aria-hidden /> Authenticity checked by the shop
                  </p>
                ) : null}
                {product.description ? <p className="mt-4 max-w-[62ch] whitespace-pre-line text-[15px] leading-7 text-ink">{product.description}</p> : null}

                {measurements.length ? (
                  <div className="mt-7">
                    <h2 className="text-[10px] font-semibold uppercase tracking-[.18em] text-stone">Measurements</h2>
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
                  <div className="mt-7">
                    <h2 className="text-[10px] font-semibold uppercase tracking-[.18em] text-stone">Details</h2>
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
        </div>
      </div>

      {!drawerOpen && (!variants.length || selected) ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
            <p className="truncate text-sm tabular-nums">{formatMWK(unitPrice)}</p>
            <button
              type="button"
              onClick={add}
              disabled={allSold}
              className="h-11 shrink-0 border border-ink px-5 text-[10px] font-semibold uppercase tracking-[.2em] disabled:border-stone/40 disabled:text-stone"
            >
              {allSold ? "Sold" : "Add to cart"}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
