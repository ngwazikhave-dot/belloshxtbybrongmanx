"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { StoreMenu } from "@/components/layout/store-menu";
import type { StoreCategory, StoreSettings } from "@/lib/catalog-types";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ProductHeader({ categories, settings }: { categories: StoreCategory[]; settings: StoreSettings }) {
  const { count, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  return (
    <>
      <header className="sticky top-0 z-30 h-16 border-b border-[#D3E6F4] bg-white/95 text-[#16324A] backdrop-blur-sm">
        <div className="relative mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-8">
          <button type="button" onClick={() => setMenuOpen(true)} className="grid h-11 w-11 place-items-center" aria-label="Open menu" aria-expanded={menuOpen}>
            <Menu size={21} strokeWidth={1.5} />
          </button>
          <Link href="/" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-lg tracking-[.16em] text-ink">
            BELLO$HXT
          </Link>
          <div className="flex items-center gap-1">
            <Link href="/shop#search" className="grid h-11 w-11 place-items-center" aria-label="Search">
              <Search size={20} strokeWidth={1.5} />
            </Link>
            <button type="button" onClick={openDrawer} className="relative grid h-11 w-11 place-items-center" aria-label={`Bag, ${mounted ? count : 0} items`}>
              <ShoppingBag size={20} strokeWidth={1.5} />
              {mounted && count > 0 ? (
                <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center bg-[#3D8FD4] px-1 text-[9px] tabular-nums text-white" aria-hidden>
                  {count}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>
      <StoreMenu open={menuOpen} onClose={() => setMenuOpen(false)} categories={categories} settings={settings} />
    </>
  );
}
