"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import type { StoreCategory, StoreSettings } from "@/lib/storefront";

export function StoreMenu({
  open,
  onClose,
  categories,
  settings,
}: {
  open: boolean;
  onClose: () => void;
  categories: StoreCategory[];
  settings: StoreSettings;
}) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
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
  }, [open, onClose]);

  return (
    <AnimatePresence onExitComplete={() => lastFocus.current?.focus()}>
      {open ? (
        <motion.div className="fixed inset-0 z-50 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Store menu"
            className="flex h-full flex-col border-r border-sand bg-paper text-ink"
            initial={{ opacity: 0, y: reduce ? 0 : -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -12 }}
            transition={{ duration: reduce ? 0 : 0.22 }}
          >
            <div className="flex items-center justify-between border-b border-sand px-5 py-4">
              <span>
                <span className="block font-display text-2xl font-semibold leading-[.85] tracking-[.08em]">BELLO$HXT</span>
                <span className="mt-1 block text-[8px] font-medium uppercase tracking-[.24em] text-stone">By Brongman</span>
              </span>
              <button ref={closeRef} onClick={onClose} className="grid h-11 w-11 place-items-center border border-sand" aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            <nav className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto overscroll-contain touch-pan-y px-5 py-5 font-display text-3xl font-medium uppercase leading-none tracking-[-.025em]" aria-label="Main navigation">
              <Link href="/" onClick={onClose} className="border-b border-sand py-3.5">Home</Link>
              <Link href="/shop" onClick={onClose} className="border-b border-sand py-3.5">Shop all</Link>
              <Link href="/shop?sort=newest" onClick={onClose} className="border-b border-sand py-3.5">New arrivals</Link>
              <Link href="/#categories" onClick={onClose} className="border-b border-sand py-3.5">Categories</Link>
              <Link href="/#story" onClick={onClose} className="border-b border-sand py-3.5">About</Link>
              {categories.map((category) => (
                <Link key={category.slug} href={`/category/${category.slug}`} onClick={onClose} className="border-b border-sand py-3.5 text-[1.55rem]">
                  {category.name}
                </Link>
              ))}
            </nav>
            <div className="mt-auto grid grid-cols-2 border-t border-sand px-5 py-5 text-sm">
              <Link href="/cart" onClick={onClose} className="py-2 underline decoration-brass underline-offset-4">Your bag</Link>
              <Link href="/wishlist" onClick={onClose} className="py-2 underline decoration-brass underline-offset-4">Wishlist</Link>
              <Link href="/help" onClick={onClose} className="py-2 underline decoration-brass underline-offset-4">Delivery & help</Link>
              <Link href="/privacy" onClick={onClose} className="py-2 underline underline-offset-4">Privacy</Link>
              <a href={`https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}`} className="col-span-2 mt-3 border-t border-sand pt-4 underline decoration-brass underline-offset-4">
                WhatsApp the shop · {settings.whatsapp_e164}
              </a>
              <p className="col-span-2 mt-3 text-xs text-stone">Lilongwe · Malawi</p>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
