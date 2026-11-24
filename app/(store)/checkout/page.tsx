import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getStoreSettings } from "@/lib/storefront";

export const metadata: Metadata = { title: "Checkout", description: "Guest checkout. Your order is saved before WhatsApp opens." };

export default async function CheckoutPage() {
  const settings = await getStoreSettings();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold tracking-[.18em] text-brass">GUEST CHECKOUT</p>
      <h1 className="mt-2 font-display text-5xl">Delivery details.</h1>
      <p className="mt-3 max-w-xl text-stone">No account needed. We save the order first, then open WhatsApp so the shop can confirm stock and delivery.</p>
      <CheckoutForm settings={settings} />
    </div>
  );
}
