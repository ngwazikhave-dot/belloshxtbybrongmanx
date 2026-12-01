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
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="flex h-full flex-col bg-paper"
            initial={{ opacity: 0, y: reduce ? 0 : -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -16 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
          >
            <div className="flex items-center justify-between border-b border-ink/15 px-4 py-4">
              <span className="text-[13px] font-semibold tracking-[.2em]">BELLO$HXT</span>
              <button ref={closeRef} onClick={onClose} className="grid h-11 w-11 place-items-center" aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            <nav className="flex flex-col gap-0 px-5 py-6 font-display text-3xl italic" aria-label="Main navigation">
              <Link href="/" onClick={onClose} className="border-b border-ink/10 py-3">
                Home
              </Link>
              <Link href="/shop" onClick={onClose} className="border-b border-ink/10 py-3">
                Shop all
              </Link>
              <Link href="/shop?sort=newest" onClick={onClose} className="border-b border-ink/10 py-3">
                New arrivals
              </Link>
              <Link href="/cart" onClick={onClose} className="border-b border-ink/10 py-3">
                Your bag
              </Link>
              {categories.map((category) => (
                <Link key={category.slug} href={`/category/${category.slug}`} onClick={onClose} className="border-b border-ink/10 py-3">
                  {category.name}
                </Link>
              ))}
            </nav>
            <div className="mt-auto space-y-3 border-t border-ink/15 px-5 py-5 text-sm">
              <a href={`https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}`} className="block underline underline-offset-4">
                WhatsApp the shop
              </a>
                <Link href="/privacy" onClick={onClose} className="block text-stone underline underline-offset-4">
                Privacy
              </Link>
              <p className="text-stone">Lilongwe · Malawi</p>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
