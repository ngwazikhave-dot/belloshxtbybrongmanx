import Image from "next/image";
import Link from "next/link";
import { formatMWK } from "@/lib/money";
import { productConditionLabel, productPrimaryImage, productStock, type StoreProduct } from "@/lib/catalog-types";

export function StoreProductCard({ product, priority = false }: { product: StoreProduct; priority?: boolean }) {
  const image = productPrimaryImage(product);
  const stock = productStock(product);
  return (
    <article className="group overflow-hidden rounded-[20px] border border-sand bg-card">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-sand">
          {image ? (
            <Image
              src={image.image_url}
              alt={image.alt || product.name}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
            />
          ) : (
            <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,#fffaf0,transparent_45%),#e6dccb]" aria-hidden />
          )}
          {stock === 0 ? (
            <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-xs text-paper">Sold</span>
          ) : null}
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium leading-tight">{product.name}</h3>
            <span className="shrink-0 rounded-full border border-sand px-2 py-1 text-[11px] text-stone">{productConditionLabel(product)}</span>
          </div>
          <p className="mt-2 font-medium tabular-nums">{formatMWK(product.price)}</p>
          {product.original_price ? <p className="mt-1 text-xs text-sale">Was <span className="line-through">{formatMWK(product.original_price)}</span></p> : null}
          <p className="mt-3 text-sm text-stone">
            {stock === 0 ? "Sold — we’ll keep an eye out for another." : stock <= 3 ? `Only ${stock} left` : "In stock"}
          </p>
        </div>
      </Link>
    </article>
  );
}

export function ProductGrid({ products }: { products: StoreProduct[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {products.map((product, index) => (
        <StoreProductCard key={product.id} product={product} priority={index < 4} />
      ))}
    </div>
  );
}

export function EmptyProducts({ title, message }: { title: string; message: string }) {
  return (
    <section className="rounded-[20px] border border-dashed border-sand bg-card p-8">
      <h2 className="font-display text-3xl">{title}</h2>
      <p className="mt-3 max-w-md text-stone">{message}</p>
    </section>
  );
}
