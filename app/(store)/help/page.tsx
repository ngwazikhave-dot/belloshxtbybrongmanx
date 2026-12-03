import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/storefront";
import { formatMWK } from "@/lib/money";

export const metadata: Metadata = {
  title: "Help & FAQs",
  description: "Pricing, delivery, checkout, and contact information for BELLO$HXT by Brongman.",
};

export default async function HelpPage() {
  const settings = await getStoreSettings();
  const whatsappUrl = `https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}`;
  const socialLinks = [
    settings.instagram_url ? { label: "Instagram", href: settings.instagram_url } : null,
    settings.facebook_url ? { label: "Facebook", href: settings.facebook_url } : null,
    settings.tiktok_url ? { label: "TikTok", href: settings.tiktok_url } : null,
  ].filter((link): link is { label: string; href: string } => Boolean(link));

  let deliveryAnswer: string;
  if (settings.delivery_mode === "free") {
    deliveryAnswer = "Delivery is currently free; no delivery fee is added at checkout.";
  } else if (settings.delivery_mode === "flat") {
    deliveryAnswer = `The configured flat delivery fee is ${formatMWK(settings.flat_delivery_fee ?? 0)}. The fee is added to your order total at checkout.`;
  } else {
    deliveryAnswer = "The delivery fee is confirmed with the shop. Checkout shows it as to be confirmed until the delivery details are agreed.";
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold tracking-[.18em] text-brass">HELP &amp; FAQs</p>
      <h1 className="mt-2 font-display text-5xl">A few useful answers.</h1>
      <p className="mt-4 max-w-2xl text-stone">Find out how prices, delivery and ordering work. If you need a hand, message the shop before placing your order.</p>

      <section className="mt-8 rounded-2xl border border-sand bg-card p-5 sm:p-6" aria-labelledby="contact-title">
        <h2 id="contact-title" className="font-display text-2xl">Contact the shop</h2>
        <p className="mt-2 text-sm leading-6 text-stone">
          WhatsApp is the shop’s contact channel for order questions and confirmations. The shop is based in Lilongwe, Malawi.
        </p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper underline-offset-4 hover:underline"
        >
          WhatsApp {settings.whatsapp_e164}
        </a>
        {socialLinks.length ? (
          <nav className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Social media">
            {socialLinks.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="text-ink underline underline-offset-4">
                {link.label}
              </a>
            ))}
          </nav>
        ) : null}
      </section>

      <section className="mt-9" aria-labelledby="faq-title">
        <h2 id="faq-title" className="font-display text-3xl">Frequently asked questions</h2>
        <div className="mt-4 divide-y divide-sand rounded-2xl border border-sand bg-card px-5 sm:px-6">
          <details className="py-4">
            <summary className="cursor-pointer font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
              What currency are prices shown in?
            </summary>
            <p className="mt-3 text-sm leading-6 text-stone">All storefront prices are in Malawi Kwacha (MWK). Any configured flat delivery fee is also shown in MWK.</p>
          </details>
          <details className="py-4">
            <summary className="cursor-pointer font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
              How is the delivery fee worked out?
            </summary>
            <p className="mt-3 text-sm leading-6 text-stone">{deliveryAnswer}</p>
          </details>
          <details className="py-4">
            <summary className="cursor-pointer font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
              Do I need an account, and what happens after checkout?
            </summary>
            <p className="mt-3 text-sm leading-6 text-stone">
              No account is needed. Your order is saved first, then WhatsApp opens so you can send the order details to the shop. The shop uses WhatsApp to confirm availability and delivery. Opening or using WhatsApp is not a payment and does not mark an order as paid.
            </p>
          </details>
          <details className="py-4">
            <summary className="cursor-pointer font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
              What is the return policy?
            </summary>
            <p className="mt-3 text-sm leading-6 text-stone">
              The storefront does not publish return terms. If you need a return clarification, please contact the shop on WhatsApp before ordering.
            </p>
          </details>
          <details className="py-4">
            <summary className="cursor-pointer font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
              How can I ask about an item or an order?
            </summary>
            <p className="mt-3 text-sm leading-6 text-stone">
              Message the shop using the configured WhatsApp contact above. For an existing order, include its reference number so the shop can help.
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
