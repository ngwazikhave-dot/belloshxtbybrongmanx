"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { StoreMenu } from "@/components/layout/store-menu";
import type { StoreCategory, StoreSettings } from "@/lib/storefront";

function safeHref(value: string | null) {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function AnnouncementBar({ settings }: { settings: StoreSettings }) {
  if (!settings.announcement_enabled || !settings.announcement_text) return null;
  const href = safeHref(settings.announcement_href);
  return (
    <div className="flex min-h-8 items-center justify-center gap-2 bg-[#111] px-3 py-1 text-center text-[9px] font-medium uppercase tracking-[.13em] text-white sm:min-h-8 sm:text-[10px]">
      <span>{settings.announcement_text}</span>
      {href && settings.announcement_link_label ? <Link href={href} className="shrink-0 underline underline-offset-2">{settings.announcement_link_label}</Link> : null}
    </div>
  );
}

export function StoreHeader({ categories, settings }: { categories: StoreCategory[]; settings: StoreSettings }) {
  const { count, openDrawer } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const isHome = pathname === "/";

  useEffect(() => {
    if (!isHome) return;
    const sync = () => setScrolled(window.scrollY > 48);
    const frame = window.requestAnimationFrame(sync);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", sync);
    };
  }, [isHome, pathname]);

  const transparent = isHome && !scrolled;
  const searchHref = "/shop#search";

  return (
    <>
      <header className={`sticky top-0 z-40 h-16 border-b transition-colors duration-200 ${isHome ? "-mb-16 border-transparent" : "border-ink/10"} ${transparent ? "bg-transparent text-white" : "bg-white text-ink"}`}>
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <button ref={menuButtonRef} type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} className="grid h-10 w-10 place-items-center xl:hidden">
              <Menu size={19} strokeWidth={1.5} />
            </button>
            <Link href="/" className="flex items-center leading-none" aria-label={`${settings.store_name} home`}>
              {settings.logo_url ? (
                <span className="relative block h-9 w-28">
                  <Image src={settings.logo_url} alt={settings.store_name} fill sizes="112px" className={`object-contain object-left ${transparent ? "brightness-0 invert" : ""}`} />
                </span>
              ) : (
                <span>
                  <strong className="block text-[15px] font-semibold tracking-[.2em]">BELLO$HXT</strong>
                  <span className="mt-1 block text-[8px] font-medium tracking-[.28em]">BY BRONGMAN</span>
                </span>
              )}
            </Link>
          </div>

          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-5 whitespace-nowrap text-[9px] font-medium uppercase tracking-[.17em] xl:flex" aria-label="Main navigation">
            <Link href="/shop" className="transition-opacity hover:opacity-60">Shop</Link>
            <Link href="/shop?sort=newest" className="transition-opacity hover:opacity-60">New arrivals</Link>
            {categories.slice(0, 3).map((category) => <Link key={category.slug} href={`/category/${category.slug}`} className="transition-opacity hover:opacity-60">{category.name}</Link>)}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <Link href={searchHref} className="grid h-10 w-10 place-items-center" aria-label="Search products">
              <Search size={18} strokeWidth={1.5} />
            </Link>
              <button type="button" onClick={openDrawer} className="relative grid h-10 w-10 place-items-center" aria-label={`Bag, ${count} items`}>
                <ShoppingBag size={18} strokeWidth={1.5} />
                {count > 0 ? <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center bg-ink px-1 text-[8px] tabular-nums text-white" aria-hidden>{count}</span> : null}
            </button>
          </div>
        </div>
      </header>
      <StoreMenu open={menuOpen} onClose={() => setMenuOpen(false)} categories={categories} settings={settings} />
    </>
  );
}

export function StoreChrome({ categories, settings, children }: { categories: StoreCategory[]; settings: StoreSettings; children: React.ReactNode }) {
  const pathname = usePathname();
  const productDetail = pathname.startsWith("/product/");
  return (
    <>
      <AnnouncementBar settings={settings} />
      {!productDetail ? <StoreHeader categories={categories} settings={settings} /> : null}
      {children}
      {!productDetail ? <WhatsAppFab settings={settings} /> : null}
      <StoreFooter settings={settings} />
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
    <footer className="mt-14 bg-[#111] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2">
        <div>
          <p className="text-[15px] font-semibold tracking-[.2em]">BELLO$HXT</p>
          <p className="mt-1 text-[8px] font-medium tracking-[.28em] text-white/65">BY BRONGMAN</p>
          <p className="mt-4 max-w-xs text-sm text-white/70">{settings.tagline}</p>
        </div>
        <div className="text-sm text-white/75 sm:text-right">
          <a href={`https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}`} className="inline-block underline underline-offset-4">WhatsApp the shop</a>
          <p className="mt-2">{settings.whatsapp_e164}</p>
          <div className="mt-3 flex flex-wrap gap-4 sm:justify-end">
            {socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">{social.label}</a>)}
          </div>
          <Link className="mt-3 inline-block underline underline-offset-4" href="/privacy">Privacy</Link>
          <p className="mt-2">Lilongwe · Malawi</p>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFab({ settings }: { settings: StoreSettings }) {
  return (
    <a href={`https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}?text=${encodeURIComponent("Hello BELLO$HXT by Brongman!")}`} aria-label="WhatsApp the shop" className="fixed bottom-20 right-4 z-30 grid h-12 w-12 place-items-center rounded-full bg-[#1f7a4d] text-white sm:bottom-6">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden>
        <path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.34 5L2 22l5.16-1.35a9.9 9.9 0 0 0 4.88 1.27h.01c5.5 0 9.96-4.46 9.96-9.96C22.01 6.46 17.54 2 12.04 2Zm0 18.2h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.1.81.83-3.02-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.21-8.25 8.21Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.97-.14.17-.29.19-.54.06-.25-.12-1.06-.39-2.02-1.25-.75-.67-1.25-1.49-1.4-1.74-.14-.25-.01-.39.11-.51.11-.11.25-.29.37-.44.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.87.86-.87 2.09 0 1.23.9 2.42 1.02 2.59.12.17 1.76 2.69 4.26 3.77.6.26 1.06.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.17-.48-.29Z" />
      </svg>
    </a>
  );
}
