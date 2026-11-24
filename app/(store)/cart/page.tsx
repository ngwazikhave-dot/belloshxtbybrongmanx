import type { Metadata } from "next";
import { CartContents } from "@/components/cart/cart-page";
import { getStoreSettings } from "@/lib/storefront";

export const metadata: Metadata = { title: "Your bag", description: "Review your finds before checkout." };

export default async function CartPage() {
  const settings = await getStoreSettings();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold tracking-[.18em] text-brass">YOUR SELECTION</p>
      <h1 className="mt-2 font-display text-5xl">Your bag.</h1>
      <CartContents settings={settings} />
    </div>
  );
}
