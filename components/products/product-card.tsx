"use client";

import Image from "next/image";
import Link from "next/link";
import { Product, formatMWK } from "@/lib/catalogue";

export function ProductCard({ product }: { product: Product }) {
  const add = () => {
    const saved = JSON.parse(localStorage.getItem("bello.cart.v1") || '{"version":1,"lines":[]}');
    const line = saved.lines.find((item: { productId: string }) => item.productId === product.id);
    if (line) line.quantity = Math.min(line.quantity + 1, product.stock); else saved.lines.push({ productId: product.id, variantId: null, quantity: 1 });
    localStorage.setItem("bello.cart.v1", JSON.stringify(saved)); window.dispatchEvent(new Event("bello-cart"));
  };
  return <article className="group overflow-hidden rounded-[20px] border border-sand bg-card"><Link href={`/product/${product.slug}`} className="block"><div className="relative aspect-[4/5] overflow-hidden bg-sand"><Image src={product.image} alt={product.name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" /></div><div className="px-4 pt-4"><div className="flex items-start justify-between gap-2"><h3 className="font-medium leading-tight">{product.name}</h3><span className="shrink-0 rounded-full border border-sand px-2 py-1 text-[11px] text-stone">{product.condition}</span></div><p className="mt-2 font-medium tabular-nums">{formatMWK(product.price)}</p>{product.originalPrice && <p className="mt-1 text-xs text-sale line-through">Was {formatMWK(product.originalPrice)}</p>}</div></Link><div className="p-4"><button onClick={add} disabled={!product.stock} className="min-h-11 w-full rounded-full bg-ink px-4 text-sm font-medium text-paper disabled:cursor-not-allowed disabled:bg-stone">{product.stock ? "Add to bag" : "Sold"}</button></div></article>;
}
