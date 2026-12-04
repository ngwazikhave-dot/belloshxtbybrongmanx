"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { ProductQuickView } from "@/components/store/product-quick-view";
import { productPrimaryImage, productStock, type StoreProduct } from "@/lib/catalog-types";
import { formatMWK, formatMWKAmount } from "@/lib/money";
import type { ProductRecommendation } from "@/lib/recommendations";

export function ProductRecommendations({ recommendations, relatedByProductId }: { recommendations: ProductRecommendation[]; relatedByProductId: Record<string, StoreProduct[]> }) {
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const { addLine } = useCart();
  if (!recommendations.length) return null;

  const addToBag = (product: StoreProduct) => {
    if (product.product_variants.length) {
      setQuickViewProduct(product);
      return;
    }
    const stock = productStock(product);
    if (stock <= 0) return;
    const accepted = addLine({ productId: product.id, variantId: null, quantity: 1 }, stock);
    if (!accepted) toast("Only the available quantity can be added");
  };

  return (
    <>
      <section className="border-y border-sand bg-paper/75 py-14 sm:py-20" aria-labelledby="recommendations-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 text-center sm:mb-9">
            <p className="section-kicker">THE BELLO$HXT EDIT</p>
            <h2 id="recommendations-title" className="mt-2 font-display text-3xl italic leading-tight text-ink sm:text-4xl">You may also like</h2>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-6">
            {recommendations.map(({ product, reason }) => {
              const image = productPrimaryImage(product);
              const alternate = product.product_images[1];
              return (
                <article key={product.id} className="group min-w-0 overflow-hidden rounded-[14px] border border-sand/70 bg-[#101010]">
                  <Link href={`/product/${product.slug}`} className="block" aria-label={`View ${product.name}, ${formatMWK(product.price)}`}>
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#242424]">
                      {image ? (
                        <>
                          <Image src={image.image_url} alt={image.alt || product.name} fill sizes="(min-width: 1280px) 16vw, (min-width: 640px) 30vw, 48vw" className={`object-contain ${alternate ? "transition-opacity duration-200 group-hover:opacity-0 group-focus-within:opacity-0" : ""}`} />
                          {alternate ? <Image src={alternate.image_url} alt={alternate.alt || `${product.name}, alternate view`} fill sizes="(min-width: 1280px) 16vw, (min-width: 640px) 30vw, 48vw" className="object-contain opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100" /> : null}
                        </>
                      ) : <div className="grid h-full place-items-center text-[10px] font-medium uppercase tracking-[.2em] text-stone">BELLO$HXT</div>}
                      {product.is_new_arrival ? <span className="absolute left-2 top-2 border border-sand bg-paper/95 px-2 py-1 text-[9px] font-medium uppercase tracking-[.16em] text-ink">New</span> : null}
                    </div>
                  </Link>
                  <div className="bg-[#101010] px-3 pb-3 pt-3">
                    <p className="truncate text-[9px] font-medium uppercase tracking-[.14em] text-stone">{reason}</p>
                    <Link href={`/product/${product.slug}`} className="mt-1 inline-block text-[13px] leading-5 text-ink hover:underline hover:underline-offset-4">{product.name}</Link>
                    <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <p className="inline-flex items-baseline gap-1.5 text-[#F4F1E8]">
                        <span className="text-[9px] font-semibold uppercase tracking-[.08em]">MWK</span>
                        <span className="text-[16px] font-semibold leading-none tabular-nums">{formatMWKAmount(product.price)}</span>
                      </p>
                      {product.original_price && product.original_price > product.price ? <p className="inline-flex items-baseline gap-1 text-stone"><span className="text-[9px] font-medium uppercase tracking-[.06em]">MWK</span><s className="text-[11px] tabular-nums">{formatMWKAmount(product.original_price)}</s></p> : null}
                    </div>
                    {product.product_variants.length ? <p className="mt-2 text-[9px] uppercase tracking-[.12em] text-stone">Choose an available size or colour</p> : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={() => addToBag(product)} disabled={productStock(product) <= 0} className="inline-flex min-h-10 items-center justify-center border border-brass bg-brass px-3 text-[9px] font-semibold uppercase tracking-[.13em] text-[#101010] transition-colors hover:bg-brass/85 disabled:cursor-not-allowed disabled:border-sand disabled:bg-card disabled:text-stone">Add to bag</button>
                      <button type="button" onClick={() => setQuickViewProduct(product)} className="inline-flex min-h-10 items-center justify-center border border-sand bg-card px-3 text-[9px] font-medium uppercase tracking-[.13em] text-ink transition-colors hover:bg-card">Quick view</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      {quickViewProduct ? <ProductQuickView key={quickViewProduct.id} product={quickViewProduct} related={relatedByProductId[quickViewProduct.id] ?? []} onClose={() => setQuickViewProduct(null)} /> : null}
    </>
  );
}
