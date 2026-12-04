"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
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
    <div className="flex min-h-9 max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 border-b border-brass/30 bg-brass px-3 py-1 text-center text-[9px] font-semibold uppercase tracking-[.08em] text-[#101010] sm:min-h-9 sm:text-[10px] sm:tracking-[.15em]">
      <span className="max-w-full">{settings.announcement_text}</span>
      {href && settings.announcement_link_label ? <Link href={href} className="shrink-0 underline underline-offset-2">{settings.announcement_link_label}</Link> : null}
    </div>
  );
}

export function StoreHeader({ categories, settings }: { categories: StoreCategory[]; settings: StoreSettings }) {
  const { count, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-sand bg-paper/95 text-ink backdrop-blur-sm">
        <div className="relative mx-auto flex h-[4.25rem] max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <button ref={menuButtonRef} type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} className="grid h-11 w-11 place-items-center lg:hidden">
              <Menu size={20} strokeWidth={1.5} />
            </button>
            <Link href="/" className="flex items-center leading-none" aria-label={`${settings.store_name} home`}>
              {settings.logo_url ? (
                <span className="relative block h-9 w-28 sm:w-32">
                  <Image src={settings.logo_url} alt={settings.store_name} fill sizes="128px" className="store-logo-image object-contain object-left" />
                </span>
              ) : (
                <span>
                  <strong className="block font-display text-[1.65rem] font-semibold leading-[.82] tracking-[.07em]">BELLO$HXT</strong>
                  <span className="mt-1 block text-[8px] font-semibold uppercase tracking-[.25em] text-stone">By Brongman</span>
                </span>
              )}
            </Link>
          </div>

          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-5 whitespace-nowrap text-[9px] font-medium uppercase tracking-[.17em] lg:flex xl:gap-7" aria-label="Main navigation">
            <Link href="/" aria-current={isActive("/") ? "page" : undefined} className="transition-colors hover:text-brass">Home</Link>
            <Link href="/shop" aria-current={isActive("/shop") ? "page" : undefined} className="transition-colors hover:text-brass">Shop</Link>
            <Link href="/#categories" className="transition-colors hover:text-brass">Categories</Link>
            <Link href="/shop?sort=newest" className="transition-colors hover:text-brass">New arrivals</Link>
            <Link href="/#story" className="transition-colors hover:text-brass">About</Link>
          </nav>

          <div className="ml-auto flex items-center gap-0.5">
            <Link href="/shop#search" className="grid h-11 w-11 place-items-center" aria-label="Search products">
              <Search size={18} strokeWidth={1.5} />
            </Link>
            <Link href="/wishlist" className="hidden h-11 w-11 place-items-center sm:grid" aria-label="Wishlist">
              <Heart size={18} strokeWidth={1.5} />
            </Link>
            <button type="button" onClick={openDrawer} className="relative grid h-11 w-11 place-items-center" aria-label={`Open bag, ${count} items`}>
              <ShoppingBag size={19} strokeWidth={1.5} />
              {count > 0 ? <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center bg-brass px-1 text-[8px] font-semibold tabular-nums text-[#101010]" aria-hidden>{count}</span> : null}
            </button>
          </div>
        </div>
      </header>
      <StoreMenu open={menuOpen} onClose={() => setMenuOpen(false)} categories={categories} settings={settings} />
    </>
  );
}

export function StoreChrome({ categories, settings, children }: { categories: StoreCategory[]; settings: StoreSettings; children: React.ReactNode }) {
  return (
    <>
      <AnnouncementBar settings={settings} />
      <StoreHeader categories={categories} settings={settings} />
      {children}
      <WhatsAppFab settings={settings} />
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
    <footer className="border-t border-sand bg-paper px-4 pb-8 pt-14 text-ink sm:px-6 lg:px-8 lg:pt-20">
      <div className="mx-auto grid max-w-[1600px] gap-10 md:grid-cols-[1.2fr_.8fr_1fr]">
        <div>
          <p className="font-display text-4xl font-semibold leading-[.85] tracking-[.04em]">BELLO$HXT</p>
          <p className="mt-2 text-[9px] font-semibold uppercase tracking-[.25em] text-stone">By Brongman</p>
          <p className="mt-5 max-w-sm text-sm leading-6 text-stone">{settings.tagline}</p>
        </div>
        <div>
          <p className="section-kicker text-brass">Explore</p>
          <nav className="mt-4 flex flex-col items-start gap-3 text-sm" aria-label="Footer navigation">
            <Link href="/shop" className="hover:text-brass">Shop all finds</Link>
            <Link href="/#categories" className="hover:text-brass">Categories</Link>
            <Link href="/#story" className="hover:text-brass">About the shop</Link>
            <Link href="/help" className="hover:text-brass">Delivery & help</Link>
            <Link href="/wishlist" className="hover:text-brass">Your wishlist</Link>
            <Link href="/privacy" className="hover:text-brass">Privacy</Link>
          </nav>
        </div>
        <div className="md:text-right">
          <p className="section-kicker text-brass">Contact</p>
          <a href={`https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}`} className="mt-4 inline-block text-sm underline decoration-brass underline-offset-4">WhatsApp the shop</a>
          <p className="mt-2 text-sm text-stone">{settings.whatsapp_e164}</p>
          <p className="mt-4 text-xs text-stone">Lilongwe · Malawi</p>
          {socials.length ? (
            <div className="mt-5 flex flex-wrap gap-4 text-xs md:justify-end">
              {socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-brass">{social.label}</a>)}
            </div>
          ) : null}
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-[1600px] flex-col justify-between gap-2 border-t border-sand pt-5 text-[9px] uppercase tracking-[.14em] text-stone sm:flex-row">
        <span>Prices shown in MWK</span>
        <span>© BELLO$HXT by Brongman</span>
      </div>
    </footer>
  );
}

export function WhatsAppFab({ settings }: { settings: StoreSettings }) {
  return (
    <a href={`https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}?text=${encodeURIComponent("Hello BELLO$HXT by Brongman!")}`} aria-label="WhatsApp the shop" className="fixed bottom-[calc(5rem_+_env(safe-area-inset-bottom))] right-4 z-30 grid h-12 w-12 place-items-center border border-[#101010] bg-brass text-[#101010] shadow-[0_8px_28px_rgba(0,0,0,.25)] transition-transform hover:-translate-y-0.5 sm:bottom-6 sm:right-6">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
        <path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.34 5L2 22l5.16-1.35a9.9 9.9 0 0 0 4.88 1.27h.01c5.5 0 9.96-4.46 9.96-9.96C22.01 6.46 17.54 2 12.04 2Zm0 18.2h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.1.81.83-3.02-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.21-8.25 8.21Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.97-.14.17-.29.19-.54.06-.25-.12-1.06-.39-2.02-1.25-.75-.67-1.25-1.49-1.4-1.74-.14-.25-.01-.39.11-.51.11-.11.25-.29.37-.44.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.87.86-.87 2.09 0 1.23.9 2.42 1.02 2.59.12.17 1.76 2.69 4.26 3.77.6.26 1.06.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.17-.48-.29Z" />
      </svg>
    </a>
  );
}
