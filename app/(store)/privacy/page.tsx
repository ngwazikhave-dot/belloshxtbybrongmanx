import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How BELLO$HXT by Brongman handles your phone number, location, and order details.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold tracking-[.18em] text-brass">PRIVACY</p>
      <h1 className="mt-2 font-display text-5xl">What we keep.</h1>
      <div className="mt-8 space-y-6 text-sm leading-7 text-stone">
        <p>
          When you place an order we save your name, phone number, delivery address, and any notes you add. If you tap “Use my
          current location”, we save the coordinates only so the shop can find you for delivery. You can skip location and type a
          landmark instead.
        </p>
        <p>
          We do not create a customer account, take card details, or send marketing email. Your order is confirmed on WhatsApp,
          using the number in your order. The shop can see your order and contact details to arrange delivery.
        </p>
        <p>
          Order pages are private to the browser that placed the order for a short time. Anonymous visitors cannot read the
          customers or orders tables.
        </p>
        <p>
          To ask about an order or request a correction, message the shop on WhatsApp from the number you ordered with. The shop
          is in Lilongwe, Malawi.
        </p>
      </div>
      <Link href="/shop" className="mt-8 inline-block rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper">
        Shop the edit
      </Link>
    </div>
  );
}
