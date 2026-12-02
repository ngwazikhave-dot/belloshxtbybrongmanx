"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { formatMWK } from "@/lib/money";
import { productStock, productUnitPrice, variantLabel, type StoreProduct, type StoreVariant } from "@/lib/catalog-types";

type QuickViewImage = { url: string; alt: string };

export function ProductQuickView({
  product,
  related,
  onClose,
}: {
  product: StoreProduct;
  related: StoreProduct[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { addLine } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(() => {
    const initialVariant = product.product_variants.find((variant) => variant.stock_quantity > 0) ?? product.product_variants[0] ?? null;
    return initialVariant?.id ?? null;
  });
  const [imageIndex, setImageIndex] = useState(0);
  const variants = product.product_variants;
  const selectedVariant = variants.find((variant) => variant.id === selectedVariantId) ?? null;
  const availableStock = selectedVariant ? selectedVariant.stock_quantity : variants.length ? 0 : product.stock_quantity;
  const gallery = useMemo<QuickViewImage[]>(() => {
    const images: QuickViewImage[] = product.product_images.map((image) => ({ url: image.image_url, alt: image.alt || product.name }));
    if (selectedVariant?.image_url && !images.some((image) => image.url === selectedVariant.image_url)) {
      images.push({ url: selectedVariant.image_url, alt: `${product.name}${variantLabel(selectedVariant) ? `, ${variantLabel(selectedVariant)}` : ""}` });
    }
    return images.slice(0, 3);
  }, [product.name, product.product_images, selectedVariant]);
  const totalStock = productStock(product);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const addToBag = () => {
    const variantId = selectedVariant?.id ?? null;
    const maxStock = selectedVariant?.stock_quantity ?? product.stock_quantity;
    if (maxStock <= 0 || (variants.length > 0 && !selectedVariant)) return;
    addLine({ productId: product.id, variantId, quantity: 1 }, maxStock);
  };

  const chooseVariant = (variant: StoreVariant) => {
    setSelectedVariantId(variant.id);
    setImageIndex(0);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      aria-labelledby="quick-view-title"
      className="m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-5xl overflow-y-auto border border-[#D3E6F4] bg-white p-0 text-[#16324A] backdrop:bg-[#16324A]/45 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)]"
    >
      <div className="flex items-center justify-end border-b border-[#D3E6F4] px-4 py-3 sm:px-6">
        <button type="button" autoFocus onClick={() => dialogRef.current?.close()} aria-label="Close quick view" className="grid h-10 w-10 place-items-center border border-[#D3E6F4] bg-white transition-colors hover:bg-[#E8F4FC]">
          <X size={17} strokeWidth={1.5} />
        </button>
      </div>

      <div className="grid lg:grid-cols-2">
        <div className="bg-[#E8F4FC] p-3 sm:p-5">
          <div className="relative aspect-square overflow-hidden bg-[#F4FAFE]">
            {gallery[imageIndex] ? (
              <Image src={gallery[imageIndex].url} alt={gallery[imageIndex].alt} fill sizes="(min-width: 1024px) 45vw, 90vw" className="object-contain" />
            ) : (
              <div className="grid h-full place-items-center text-[10px] font-medium uppercase tracking-[.2em] text-[#5C7A90]">BELLO$HXT</div>
            )}
          </div>
          {gallery.length > 1 ? (
            <div className="mt-3 grid grid-cols-3 gap-2" aria-label="Product images">
              {gallery.map((image, index) => (
                <button key={image.url} type="button" onClick={() => setImageIndex(index)} aria-label={`Show image ${index + 1}`} aria-pressed={imageIndex === index} className={`relative aspect-square border bg-white ${imageIndex === index ? "border-[#3D8FD4]" : "border-[#D3E6F4]"}`}>
                  <Image src={image.url} alt="" fill sizes="25vw" className="object-contain" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="p-5 sm:p-8 lg:p-10">
          {product.category ? <p className="section-kicker">{product.category.name}</p> : null}
          <h2 id="quick-view-title" className="mt-2 font-display text-3xl italic leading-tight sm:text-4xl">{product.name}</h2>
          <p className="mt-3 text-base font-medium tabular-nums">{formatMWK(productUnitPrice(product, selectedVariant))}</p>
          {product.original_price ? <p className="mt-1 text-xs text-[#5C7A90] line-through">{formatMWK(product.original_price)}</p> : null}

          {variants.length ? (
            <fieldset className="mt-6">
              <legend className="text-[10px] font-medium uppercase tracking-[.16em] text-[#5C7A90]">Choose an available option</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {variants.map((variant, index) => {
                  const label = variantLabel(variant) || `Option ${index + 1}`;
                  const chosen = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={variant.stock_quantity <= 0}
                      onClick={() => chooseVariant(variant)}
                      aria-pressed={chosen}
                      aria-label={`${label}${variant.stock_quantity > 0 ? "" : ", out of stock"}`}
                      className={`min-h-10 border px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${chosen ? "border-[#3D8FD4] bg-[#E8F4FC] text-[#16324A]" : "border-[#D3E6F4] bg-white text-[#16324A] hover:bg-[#F4FAFE]"}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null}

          <p className="mt-4 text-xs text-[#5C7A90]">{availableStock > 0 ? "Available to add to bag" : totalStock > 0 ? "Choose an in-stock option" : "Currently out of stock"}</p>
          <button type="button" onClick={addToBag} disabled={availableStock <= 0 || (variants.length > 0 && !selectedVariant)} className="mt-5 inline-flex min-h-12 w-full items-center justify-center border border-[#3D8FD4] bg-[#3D8FD4] px-5 text-[10px] font-semibold uppercase tracking-[.18em] text-white transition-colors hover:bg-[#2F7FBE] disabled:cursor-not-allowed disabled:border-[#D3E6F4] disabled:bg-[#E8F4FC] disabled:text-[#5C7A90]">
            Add to bag
          </button>
          <Link href={`/product/${product.slug}`} onClick={onClose} className="mt-4 inline-block text-[10px] font-medium uppercase tracking-[.15em] text-[#16324A] underline underline-offset-4">View full details</Link>
        </div>
      </div>

      {related.length ? (
        <section className="border-t border-[#D3E6F4] px-5 py-6 sm:px-8" aria-labelledby="quick-view-related">
          <h3 id="quick-view-related" className="font-display text-2xl italic">Complete the look</h3>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
            {related.map((item) => {
              const image = item.product_images[0];
              return (
                <Link key={item.id} href={`/product/${item.slug}`} onClick={onClose} className="group min-w-0">
                  <div className="relative aspect-square overflow-hidden bg-[#E8F4FC]">
                    {image ? <Image src={image.image_url} alt={image.alt || item.name} fill sizes="30vw" className="object-contain transition-transform duration-300 group-hover:scale-[1.02]" /> : null}
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#16324A]">{item.name}</p>
                  <p className="mt-1 text-[10px] tabular-nums text-[#5C7A90]">{formatMWK(item.price)}</p>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </dialog>
  );
}
