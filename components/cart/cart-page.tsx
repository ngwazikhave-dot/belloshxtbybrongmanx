"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { formatMWK } from "@/lib/money";
import { lineKey } from "@/lib/cart";
import type { StoreSettings } from "@/lib/catalog-types";

export function CartContents({ settings }: { settings: StoreSettings }) {
  const { items, subtotal, setQuantity, removeLine, ready } = useCart();
  const deliveryFee = settings.delivery_mode === "flat" ? settings.flat_delivery_fee ?? 0 : settings.delivery_mode === "free" ? 0 : null;
  const total = subtotal + (deliveryFee ?? 0);

  if (!ready) {
    return <div className="mt-8 h-64 animate-pulse rounded-[20px] border border-sand bg-card" aria-label="Loading bag" />;
  }

  if (!items.length) {
    return (
      <div className="mt-8 rounded-[20px] border border-dashed border-sand p-10 text-center">
        <p className="font-display text-3xl">Your bag is empty.</p>
        <p className="mt-2 text-stone">The floor is full of good finds.</p>
        <Link href="/shop" className="mt-5 inline-block rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
      <div className="divide-y divide-sand rounded-[20px] border border-sand bg-card">
        {items.map((item) => (
          <div key={lineKey(item)} className="flex gap-3 p-4">
            <Link href={`/product/${item.slug}`} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-sand">
              {item.image ? <Image src={item.image} alt={item.alt} fill sizes="96px" className="object-cover" /> : null}
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/product/${item.slug}`} className="font-medium leading-tight">{item.name}</Link>
                <button onClick={() => removeLine(item)} className="text-xs text-stone underline underline-offset-4">Remove</button>
              </div>
              {item.variantLabel ? <p className="mt-1 text-xs text-stone">{item.variantLabel}</p> : null}
              <p className="mt-1 text-sm tabular-nums">{formatMWK(item.unitPrice)}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button onClick={() => setQuantity(item, item.quantity - 1)} className="grid h-11 w-11 place-items-center rounded-xl border border-sand" aria-label={`Reduce ${item.name} quantity`}>
                    <Minus size={15} />
                  </button>
                  <span className="w-6 text-center text-sm tabular-nums">{item.quantity}</span>
                  <button
                    onClick={() => setQuantity(item, item.quantity + 1)}
                    disabled={item.quantity >= item.maxStock}
                    className="grid h-11 w-11 place-items-center rounded-xl border border-sand disabled:opacity-40"
                    aria-label={`Increase ${item.name} quantity`}
                  >
                    <Plus size={15} />
                  </button>
                </div>
                <strong className="text-sm tabular-nums">{formatMWK(item.unitPrice * item.quantity)}</strong>
              </div>
              {item.quantity >= item.maxStock ? <p className="mt-2 text-xs text-sale">Only {item.maxStock} left</p> : null}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[20px] bg-sand p-5">
        <h2 className="font-display text-2xl">Order summary</h2>
        <div className="mt-4 space-y-3 text-sm">
          <p className="flex justify-between"><span>Subtotal</span><strong className="tabular-nums">{formatMWK(subtotal)}</strong></p>
          <p className="flex justify-between"><span>Delivery</span><span className="tabular-nums">{deliveryFee === null ? "To be confirmed" : formatMWK(deliveryFee)}</span></p>
          <p className="flex justify-between border-t border-ink/15 pt-3 text-base"><strong>Total</strong><strong className="tabular-nums">{formatMWK(total)}</strong></p>
        </div>
        <Link href="/checkout" className="mt-5 hidden rounded-full bg-ink px-5 py-3 text-center text-sm font-semibold text-paper lg:block">
          Checkout
        </Link>
        <Link href="/shop" className="mt-3 block text-center text-sm underline underline-offset-4">Continue shopping</Link>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-sand bg-paper/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-stone">{items.reduce((total, item) => total + item.quantity, 0)} items</p>
            <p className="font-medium tabular-nums">{formatMWK(total)}</p>
          </div>
          <Link href="/checkout" className="min-h-12 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper">Checkout</Link>
        </div>
      </div>
      <div className="h-16 lg:hidden" />
    </div>
  );
}
