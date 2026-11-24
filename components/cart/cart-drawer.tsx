"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { formatMWK } from "@/lib/money";
import type { StoreSettings } from "@/lib/catalog-types";
import { lineKey } from "@/lib/cart";

export function CartDrawer({ settings }: { settings: StoreSettings }) {
  const { items, lines, subtotal, drawerOpen, closeDrawer, setQuantity, removeLine } = useCart();
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!drawerOpen) {
      lastFocus.current?.focus();
      return;
    }
    lastFocus.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [closeDrawer, drawerOpen]);

  const delivery = settings.delivery_mode === "flat" ? formatMWK(settings.flat_delivery_fee ?? 0) : settings.delivery_mode === "free" ? formatMWK(0) : "To be confirmed";
  const total = settings.delivery_mode === "flat" ? subtotal + (settings.flat_delivery_fee ?? 0) : subtotal;

  if (!mounted) return null;

  return (
    <AnimatePresence onExitComplete={() => lastFocus.current?.focus()}>
      {drawerOpen ? (
        <div className="fixed inset-0 z-50" aria-live="polite">
          <motion.button
            type="button"
            aria-label="Close bag"
            className="absolute inset-0 bg-ink/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={closeDrawer}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-card shadow-2xl"
            initial={{ x: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between border-b border-sand px-5 py-4">
              <h2 className="font-display text-2xl">Your bag.</h2>
              <button ref={closeRef} onClick={closeDrawer} className="grid h-11 w-11 place-items-center rounded-full border border-sand" aria-label="Close bag">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {!items.length && lines.length ? (
                <p className="py-8 text-center text-sm text-stone">Updating your bag…</p>
              ) : !items.length ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-3xl">Your bag is empty.</p>
                  <p className="mt-2 text-sm text-stone">The floor is full of good finds.</p>
                  <Link href="/shop" onClick={closeDrawer} className="mt-5 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper">
                    Shop the edit
                  </Link>
                </div>
              ) : (
                <ul className="space-y-5">
                  {items.map((item) => (
                    <li key={lineKey(item)} className="flex gap-3">
                      <Link href={`/product/${item.slug}`} onClick={closeDrawer} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                        {item.image ? <Image src={item.image} alt={item.alt} fill sizes="80px" className="object-cover" /> : null}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link href={`/product/${item.slug}`} onClick={closeDrawer} className="font-medium leading-tight">
                            {item.name}
                          </Link>
                          <button onClick={() => removeLine(item)} className="text-xs text-stone underline underline-offset-4" aria-label={`Remove ${item.name}`}>
                            Remove
                          </button>
                        </div>
                        {item.variantLabel ? <p className="mt-1 text-xs text-stone">{item.variantLabel}</p> : null}
                        <p className="mt-1 text-sm tabular-nums">{formatMWK(item.unitPrice)}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              className="grid h-11 w-11 place-items-center rounded-xl border border-sand disabled:opacity-40"
                              onClick={() => setQuantity(item, item.quantity - 1)}
                              aria-label="Reduce quantity"
                            >
                              <Minus size={15} />
                            </button>
                            <span className="w-6 text-center text-sm tabular-nums">{item.quantity}</span>
                            <button
                              className="grid h-11 w-11 place-items-center rounded-xl border border-sand disabled:opacity-40"
                              onClick={() => setQuantity(item, item.quantity + 1)}
                              disabled={item.quantity >= item.maxStock}
                              aria-label="Increase quantity"
                            >
                              <Plus size={15} />
                            </button>
                          </div>
                          <strong className="text-sm tabular-nums">{formatMWK(item.unitPrice * item.quantity)}</strong>
                        </div>
                        {item.quantity >= item.maxStock ? <p className="mt-2 text-xs text-sale">Only {item.maxStock} left</p> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {items.length ? (
              <div className="border-t border-sand px-5 py-4">
                <div className="flex justify-between text-sm"><span>Subtotal</span><strong className="tabular-nums">{formatMWK(subtotal)}</strong></div>
                <div className="mt-2 flex justify-between text-sm text-stone"><span>Delivery</span><span>{delivery}</span></div>
                <div className="mt-3 flex justify-between border-t border-sand pt-3"><strong>Total</strong><strong className="tabular-nums">{formatMWK(total)}</strong></div>
                <Link href="/checkout" onClick={closeDrawer} className="mt-4 block rounded-full bg-ink px-5 py-3 text-center text-sm font-semibold text-paper">
                  Checkout
                </Link>
                <button onClick={closeDrawer} className="mt-2 w-full py-2 text-center text-sm underline underline-offset-4">
                  Continue shopping
                </button>
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
