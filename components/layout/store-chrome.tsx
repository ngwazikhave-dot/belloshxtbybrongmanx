"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function StoreHeader() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const refresh = () => {
      try { setCount(JSON.parse(localStorage.getItem("bello.cart.v1") || '{"lines":[]}').lines.reduce((sum: number, line: { quantity: number }) => sum + line.quantity, 0)); } catch { setCount(0); }
    };
    refresh(); window.addEventListener("storage", refresh); window.addEventListener("bello-cart", refresh);
    return () => { window.removeEventListener("storage", refresh); window.removeEventListener("bello-cart", refresh); };
  }, []);
  return <header className="sticky top-0 z-30 border-b border-sand bg-paper/95 backdrop-blur">
    <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      <Link href="/" className="leading-none" aria-label="Bello Shit home"><strong className="block font-display text-xl tracking-tight">BELLO SHIT</strong><span className="block pt-1 text-[9px] font-medium tracking-[.24em]">BY BRONGMAN</span></Link>
      <nav className="hidden items-center gap-7 text-sm md:flex" aria-label="Main navigation"><Link href="/shop">Shop</Link><Link href="/category/clothing">Clothing</Link><Link href="/category/shoes">Shoes</Link><Link href="/category/iphones">iPhones</Link></nav>
      <Link href="/cart" className="rounded-full border border-ink px-4 py-2 text-sm font-medium">Bag <span className="ml-1 tabular-nums">{count}</span></Link>
    </div>
  </header>;
}

export function StoreFooter() {
 return <footer className="mt-16 bg-charcoal px-4 py-12 text-paper sm:px-6 lg:px-8"><div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2"><div><p className="font-display text-2xl">BELLO SHIT</p><p className="mt-2 text-sm text-paper/70">First Grade. Best Finds. Better Prices.</p></div><div className="text-sm text-paper/75 sm:text-right"><a href="https://wa.me/265994781386">WhatsApp the shop</a><p className="mt-2">Lilongwe · Malawi</p><Link className="mt-2 inline-block underline underline-offset-4" href="/privacy">Privacy</Link></div></div></footer>;
}
