import Image from "next/image";
import Link from "next/link";
import { formatMWK, formatMWKAmount } from "@/lib/money";
import { productConditionLabel, productPrimaryImage, productStock, type StoreProduct } from "@/lib/catalog-types";
import { QuickAddButton } from "@/components/products/quick-add-button";
import { WishlistToggle } from "@/components/products/wishlist-toggle";

export function StoreProductCard({
  product,
  priority = false,
  layout = "grid",
}: {
  product: StoreProduct;
  priority?: boolean;
  layout?: "grid" | "rail";
}) {
  const image = productPrimaryImage(product);
  const alternate = product.product_images[1] ?? null;
  const stock = productStock(product);
  const brand = typeof product.specifications.brand === "string" ? product.specifications.brand.trim() : "";
  const availableSizes = [...new Set(product.product_variants.filter((variant) => variant.stock_quantity > 0 && variant.size).map((variant) => variant.size as string))];
  const badges = [
    product.is_new_arrival ? "NEW" : null,
    product.condition === "first_grade" ? "FIRST GRADE" : product.condition === "very_good" ? "VERY GOOD" : null,
    stock === 1 ? "LOW STOCK" : null,
    stock === 0 ? "SOLD OUT" : null,
  ].filter((badge): badge is string => Boolean(badge));

  return (
    <article className="group min-w-0 overflow-hidden rounded-[14px] border border-sand/70 bg-[#101010]">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#242424]">
        <Link href={`/product/${product.slug}`} className="block h-full" aria-label={`View ${product.name}, ${formatMWK(product.price)}`}>
          {image ? (
            <>
              <Image src={image.image_url} alt={image.alt || product.name} fill priority={priority} sizes={layout === "rail" ? "(min-width: 1280px) 23vw, (min-width: 640px) 44vw, 78vw" : "(min-width: 1024px) 25vw, 50vw"} className={`object-contain ${alternate ? "transition-opacity duration-200 group-hover:opacity-0 group-focus-within:opacity-0" : ""}`} />
              {alternate ? <Image src={alternate.image_url} alt={alternate.alt || `${product.name}, alternate view`} fill sizes={layout === "rail" ? "(min-width: 1280px) 23vw, (min-width: 640px) 44vw, 78vw" : "(min-width: 1024px) 25vw, 50vw"} className="object-contain opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100" /> : null}
            </>
          ) : (
            <div className="grid h-full place-items-center px-6 text-center font-display text-3xl font-semibold uppercase tracking-[.08em] text-stone">BELLO$HXT</div>
          )}
        </Link>
        {badges.length ? <div className="absolute left-3 top-3 flex max-w-[70%] flex-wrap gap-1.5">{badges.map((badge) => <span key={badge} className={`border px-2 py-1 text-[8px] font-semibold uppercase tracking-[.13em] ${badge === "LOW STOCK" || badge === "SOLD OUT" ? "border-paper/40 bg-black/70 text-paper" : "border-brass/70 bg-black/75 text-brass"}`}>{badge}</span>)}</div> : null}
        <WishlistToggle id={product.id} name={product.name} />
      </div>

      <div className="bg-[#101010] px-3 pb-3 pt-3 sm:px-4">
        {product.category ? <p className="mb-1 truncate text-[9px] font-medium uppercase tracking-[.16em] text-stone">{product.category.name}</p> : null}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/product/${product.slug}`} className="inline-block text-[13px] leading-5 text-ink hover:text-brass">{product.name}</Link>
            {brand ? <p className="mt-1 truncate text-[9px] uppercase tracking-[.14em] text-stone">{brand}</p> : null}
          </div>
          <span className="shrink-0 text-right text-[8px] uppercase tracking-[.12em] text-stone">{productConditionLabel(product)}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="inline-flex items-baseline gap-1.5 text-[#F4F1E8]">
            <span className="text-[9px] font-semibold uppercase tracking-[.08em]">MWK</span>
            <span className="text-[16px] font-semibold leading-none tabular-nums">{formatMWKAmount(product.price)}</span>
          </p>
          {product.original_price && product.original_price > product.price ? (
            <p className="inline-flex items-baseline gap-1 text-stone">
              <span className="text-[9px] font-medium uppercase tracking-[.06em]">MWK</span>
              <s className="text-[11px] tabular-nums">{formatMWKAmount(product.original_price)}</s>
            </p>
          ) : null}
        </div>
        {availableSizes.length ? <p className="mt-2 text-[9px] uppercase tracking-[.12em] text-stone" aria-label="Available sizes">Sizes: {availableSizes.join(" · ")}</p> : null}
        <QuickAddButton product={product} stock={stock} />
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: StoreProduct[] }) {
  return <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4">{products.map((product, index) => <StoreProductCard key={product.id} product={product} priority={index < 4} />)}</div>;
}

export function EmptyProducts({ title, message }: { title: string; message: string }) {
  return (
    <section className="border-y border-sand bg-card px-6 py-10 text-ink">
      <h2 className="font-display text-4xl font-semibold uppercase">{title}</h2>
      <p className="mt-3 max-w-md text-sm text-stone">{message}</p>
      <Link href="/shop" className="mt-5 inline-flex border-b border-brass pb-1 text-[10px] font-semibold uppercase tracking-[.15em]">Clear filters</Link>
    </section>
  );
}
