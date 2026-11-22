import Image from "next/image";
import Link from "next/link";
import { formatMWK } from "@/lib/phone";
import type { StoreProduct } from "@/lib/storefront";

export function StoreProductCard({ product }: { product: StoreProduct }) {
  const image = [...product.product_images].sort((a, b) => ((a as { display_order?: number }).display_order ?? 0) - ((b as { display_order?: number }).display_order ?? 0))[0];
  const stock = product.product_variants.length ? product.product_variants.filter((variant) => variant.is_active).reduce((total, variant) => total + variant.stock_quantity, 0) : product.stock_quantity;
  return <article className="group overflow-hidden rounded-[20px] border border-sand bg-card"><Link href={`/product/${product.slug}`} className="block"><div className="relative aspect-[4/5] overflow-hidden bg-sand">{image ? <Image src={image.image_url} alt={image.alt || product.name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]" /> : <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,#fffaf0,transparent_45%),#e6dccb]" />}</div><div className="p-4"><div className="flex items-start justify-between gap-2"><h3 className="font-medium leading-tight">{product.name}</h3><span className="shrink-0 rounded-full border border-sand px-2 py-1 text-[11px] text-stone">{product.condition.replaceAll("_", " ")}</span></div><p className="mt-2 font-medium tabular-nums">{formatMWK(product.price)}</p>{product.original_price && <p className="mt-1 text-xs text-sale line-through">Was {formatMWK(product.original_price)}</p>}<p className="mt-3 text-sm text-stone">{stock ? stock <= 3 ? `Only ${stock} left` : "In stock" : "Sold — we’ll keep an eye out for another."}</p></div></Link></article>;
}
