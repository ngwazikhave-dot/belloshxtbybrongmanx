"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { SoapBubbleIconButton } from "@/components/soap-bubble";
import type { StoreCategory, StoreSettings } from "@/lib/storefront";

export function StoreHeader({ categories, settings }: { categories: StoreCategory[]; settings: StoreSettings }) {
  const { count, openDrawer } = useCart();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      (menuButtonRef.current ?? lastFocus.current)?.focus();
      return;
    }
    lastFocus.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab" || !menuRef.current) return;
      const focusable = menuRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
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
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-sand bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-18 lg:px-8">
          <Link href="/" className="flex items-center gap-2 leading-none" aria-label={`${settings.store_name} home`}>
            {settings.logo_url ? (
              <span className="relative block h-9 w-28">
                <Image src={settings.logo_url} alt={settings.store_name} fill sizes="112px" className="object-contain object-left" />
              </span>
            ) : (
              <span>
                <strong className="block font-display text-xl tracking-tight">BELLO$HXT</strong>
                <span className="block pt-1 text-[9px] font-medium tracking-[.24em]">BY BRONGMAN</span>
              </span>
            )}
          </Link>

          <nav className="hidden items-center gap-7 text-sm md:flex" aria-label="Main navigation">
            <Link href="/shop">Shop</Link>
            {categories.map((category) => (
              <Link key={category.slug} href={`/category/${category.slug}`}>
                {category.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <SoapBubbleIconButton
              type="button"
              onClick={openDrawer}
              className="relative flex h-11 w-11 items-center justify-center"
              aria-label={`Bag, ${mounted ? count : 0} items`}
            >
              <ShoppingBag size={16} aria-hidden />
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] tabular-nums text-paper" aria-hidden>
                {mounted ? count : 0}
              </span>
            </SoapBubbleIconButton>
            <SoapBubbleIconButton
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center md:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu size={18} />
            </SoapBubbleIconButton>
          </div>
        </div>
      </header>

      <AnimatePresence onExitComplete={() => (menuButtonRef.current ?? lastFocus.current)?.focus()}>
        {menuOpen ? (
          <motion.div className="fixed inset-0 z-50 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              ref={menuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="flex h-full flex-col bg-card"
              initial={{ opacity: 0, y: reduce ? 0 : -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -16 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
            >
              <div className="flex items-center justify-between border-b border-sand px-4 py-3">
                <span className="font-display text-xl">Menu</span>
                <button ref={closeRef} onClick={() => setMenuOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-sand" aria-label="Close menu">
                  <X size={18} />
                </button>
              </div>
              <nav className="flex flex-col gap-1 px-4 py-6 text-2xl font-display" aria-label="Mobile navigation">
                <Link href="/shop" className="py-2">Shop all</Link>
                {categories.map((category) => (
                  <Link key={category.slug} href={`/category/${category.slug}`} className="py-2">
                    {category.name}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto space-y-3 border-t border-sand px-4 py-5 text-sm">
                <a href={`https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}`} className="block underline underline-offset-4">
                  WhatsApp the shop
                </a>
                <Link href="/privacy" className="block text-stone underline underline-offset-4">Privacy</Link>
                <p className="text-stone">Lilongwe · Malawi</p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export function StoreFooter({ settings }: { settings: StoreSettings }) {
  const socials = [
    settings.instagram_url ? { href: settings.instagram_url, label: "Instagram" } : null,
    settings.facebook_url ? { href: settings.facebook_url, label: "Facebook" } : null,
    settings.tiktok_url ? { href: settings.tiktok_url, label: "TikTok" } : null,
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <footer className="mt-16 bg-charcoal px-4 py-12 text-paper sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2">
        <div>
          <p className="font-display text-2xl">BELLO$HXT</p>
          <p className="mt-1 text-[9px] font-medium tracking-[.24em] text-paper/60">BY BRONGMAN</p>
          <p className="mt-3 max-w-xs text-sm text-paper/70">{settings.tagline}</p>
        </div>
        <div className="text-sm text-paper/75 sm:text-right">
          <a href={`https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}`} className="inline-block underline underline-offset-4">
            WhatsApp the shop
          </a>
          <p className="mt-2">{settings.whatsapp_e164}</p>
          <div className="mt-3 flex flex-wrap gap-4 sm:justify-end">
            {socials.map((social) => (
              <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                {social.label}
              </a>
            ))}
          </div>
          <Link className="mt-3 inline-block underline underline-offset-4" href="/privacy">
            Privacy
          </Link>
          <p className="mt-2">Lilongwe · Malawi</p>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFab({ settings }: { settings: StoreSettings }) {
  return (
    <a
      href={`https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}?text=${encodeURIComponent("Hello BELLO$HXT by Brongman!")}`}
      aria-label="WhatsApp the shop"
      className="fixed bottom-20 right-4 z-30 grid h-12 w-12 place-items-center rounded-full bg-[#1f7a4d] text-paper shadow-lg sm:bottom-6"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden>
        <path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.34 5L2 22l5.16-1.35a9.9 9.9 0 0 0 4.88 1.27h.01c5.5 0 9.96-4.46 9.96-9.96C22.01 6.46 17.54 2 12.04 2Zm0 18.2h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.1.81.83-3.02-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.21-8.25 8.21Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.97-.14.17-.29.19-.54.06-.25-.12-1.06-.39-2.02-1.25-.75-.67-1.25-1.49-1.4-1.74-.14-.25-.01-.39.11-.51.11-.11.25-.29.37-.44.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.87.86-.87 2.09 0 1.23.9 2.42 1.02 2.59.12.17 1.76 2.69 4.26 3.77.6.26 1.06.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.17-.48-.29Z" />
      </svg>
    </a>
  );
}
