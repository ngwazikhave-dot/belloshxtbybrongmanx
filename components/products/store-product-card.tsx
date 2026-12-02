import Image from "next/image";
import Link from "next/link";
import { formatMWK } from "@/lib/money";
import { productConditionLabel, productPrimaryImage, productStock, type StoreProduct } from "@/lib/catalog-types";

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
  const sizes = new Map<string, boolean>();
  for (const variant of product.product_variants) {
    if (!variant.size) continue;
    sizes.set(variant.size, Boolean(sizes.get(variant.size) || variant.stock_quantity > 0));
  }
  const sizeRows = [...sizes.entries()];

  return (
    <article className={`group min-w-0 ${layout === "rail" ? "" : "bg-[#F4FAFE]"}`}>
      <Link href={`/product/${product.slug}`} className="block" aria-label={`View ${product.name}, ${formatMWK(product.price)}`}>
        <div className={`relative overflow-hidden border border-[#D3E6F4] bg-[#E8F4FC] ${layout === "rail" ? "aspect-square" : "aspect-[4/5]"}`}>
          {image ? (
            <>
              <Image
                src={image.image_url}
                alt={image.alt || product.name}
                fill
                priority={priority}
                sizes={layout === "rail" ? "(min-width: 1280px) 23vw, (min-width: 640px) 44vw, 78vw" : "(min-width: 1024px) 25vw, 50vw"}
                className={`object-contain ${alternate ? "transition-opacity duration-200 group-hover:opacity-0 group-focus-within:opacity-0" : ""}`}
              />
              {alternate ? <Image src={alternate.image_url} alt={alternate.alt || `${product.name}, alternate view`} fill sizes={layout === "rail" ? "(min-width: 1280px) 23vw, (min-width: 640px) 44vw, 78vw" : "(min-width: 1024px) 25vw, 50vw"} className="object-contain opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100" /> : null}
            </>
          ) : (
            <div className="grid h-full min-h-48 place-items-center px-6 text-center text-[10px] font-medium uppercase tracking-[.2em] text-[#5C7A90]">BELLO$HXT</div>
          )}
          {product.is_new_arrival ? <span className="absolute left-3 top-3 border border-[#D3E6F4] bg-white/95 px-2 py-1 text-[9px] font-medium uppercase tracking-[.16em] text-[#16324A]">NEW</span> : null}
          {stock === 0 ? <span className="absolute bottom-3 left-3 border border-[#D3E6F4] bg-white/95 px-2 py-1 text-[9px] font-medium uppercase tracking-[.16em] text-[#5C7A90]">SOLD</span> : null}
        </div>
      </Link>

      <div className="pt-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {product.category ? <p className="mb-1 truncate text-[9px] font-medium uppercase tracking-[.16em] text-[#5C7A90]">{product.category.name}</p> : null}
            <Link href={`/product/${product.slug}`} className="inline-block text-[13px] leading-5 text-[#16324A] hover:underline hover:underline-offset-4">
              {product.name}
            </Link>
          </div>
          <span className="shrink-0 text-[9px] uppercase tracking-[.12em] text-[#5C7A90]">{productConditionLabel(product)}</span>
        </div>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <p className="text-[12px] font-medium tabular-nums text-[#16324A]">{formatMWK(product.price)}</p>
          {product.original_price ? <p className="text-[10px] tabular-nums text-[#5C7A90] line-through">{formatMWK(product.original_price)}</p> : null}
        </div>
        {sizeRows.length ? (
          <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[9px] uppercase tracking-[.12em]" aria-label="Product sizes">
            {sizeRows.map(([size, available]) => <span key={size} className={available ? "text-[#16324A] hover:underline hover:underline-offset-4" : "text-[#5C7A90]/55"}>{size}</span>)}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: StoreProduct[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4">
      {products.map((product, index) => <StoreProductCard key={product.id} product={product} priority={index < 4} />)}
    </div>
  );
}

export function EmptyProducts({ title, message }: { title: string; message: string }) {
  return (
    <section className="border-y border-[#D3E6F4] bg-[#E8F4FC] px-6 py-10 text-[#16324A]">
      <h2 className="font-display text-3xl italic">{title}</h2>
      <p className="mt-3 max-w-md text-sm text-[#5C7A90]">{message}</p>
    </section>
  );
}
