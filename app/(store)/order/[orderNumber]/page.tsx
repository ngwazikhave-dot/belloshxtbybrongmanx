import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ContinueToWhatsApp, CopyReference, WhatsAppAutoOpen } from "@/components/checkout/confirmation-actions";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/orders";
import { formatMWK, formatLocalPhone } from "@/lib/money";
import { orderCookieName, verifyOrderCookie } from "@/lib/order-token";

const statusLabels: Record<string, string> = {
  pending_confirmation: "Pending confirmation",
  confirmed: "Confirmed",
  processing: "Processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
};

type OrderRow = {
  order_number: string;
  subtotal: number;
  delivery_fee: number | null;
  total: number;
  status: string;
  delivery_address: string;
  city: string;
  google_maps_url: string | null;
  customer_map_url: string | null;
  created_at: string;
  customer: {
    full_name: string;
    phone_e164: string;
    alternative_phone_e164: string | null;
  } | null;
  order_items: {
    id: string;
    product_name_snapshot: string;
    selected_size: string | null;
    selected_colour: string | null;
    quantity: number;
    unit_price: number;
    line_total: number;
  }[];
};

async function canViewOrder(orderNumber: string) {
  const cookieStore = await cookies();
  return verifyOrderCookie(orderNumber, cookieStore.get(orderCookieName(orderNumber))?.value);
}

export async function generateMetadata({ params }: { params: Promise<{ orderNumber: string }> }): Promise<Metadata> {
  const { orderNumber } = await params;
  if (!(await canViewOrder(orderNumber))) notFound();
  return { title: "Order saved", robots: { index: false, follow: false } };
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ orderNumber }, query] = await Promise.all([params, searchParams]);
  const cookieStore = await cookies();
  const hasCookie = verifyOrderCookie(orderNumber, cookieStore.get(orderCookieName(orderNumber))?.value);
  if (!hasCookie) notFound();

  const client = createSupabaseAdminClient();
  const [{ data }, { data: settings }] = await Promise.all([
    client
      .from("orders")
      .select(
        "order_number,subtotal,delivery_fee,total,status,delivery_address,city,google_maps_url,customer_map_url,created_at,customer:customers(full_name,phone_e164,alternative_phone_e164),order_items(id,product_name_snapshot,selected_size,selected_colour,quantity,unit_price,line_total)",
      )
      .eq("order_number", orderNumber)
      .maybeSingle(),
    client.from("store_settings").select("whatsapp_e164").eq("id", true).single(),
  ]);

  const order = data as unknown as OrderRow | null;
  if (!order || !order.customer) notFound();

  const message = buildWhatsAppMessage({
    reference: order.order_number,
    name: order.customer.full_name,
    phone: order.customer.phone_e164 ? formatLocalPhone(order.customer.phone_e164) : "",
    altPhone: order.customer.alternative_phone_e164 ? formatLocalPhone(order.customer.alternative_phone_e164) : null,
    area: order.city,
    address: order.delivery_address,
    items: order.order_items.map((item) => ({
      name: item.product_name_snapshot,
      size: item.selected_size,
      colour: item.selected_colour,
      quantity: item.quantity,
      unitPrice: item.unit_price,
    })),
    subtotal: order.subtotal,
    deliveryFee: order.delivery_fee,
    total: order.total,
    gpsUrl: order.google_maps_url,
    customerMapUrl: order.customer_map_url,
  });
  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_e164 ?? "+265994781386", message);
  const autoOpen = query.send === "1";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <WhatsAppAutoOpen url={whatsappUrl} enabled={autoOpen} />
      <p className="text-xs font-semibold tracking-[.18em] text-brass">ORDER SAVED</p>
      <h1 className="mt-2 font-display text-5xl tracking-tight">{order.order_number}</h1>
      <p className="mt-4 rounded-xl border border-sand bg-card p-4 text-sm">
        <strong>{statusLabels[order.status] ?? order.status}.</strong> Opening WhatsApp does not mark this order paid. We confirm availability on WhatsApp.
      </p>

      <section className="mt-7 rounded-[20px] border border-sand bg-card p-5">
        <h2 className="font-display text-2xl">Your order</h2>
        <div className="mt-4 space-y-4">
          {order.order_items.map((item) => (
            <div key={item.id} className="flex justify-between gap-4 text-sm">
              <p>
                {item.product_name_snapshot}
                {item.selected_size || item.selected_colour
                  ? ` — ${[item.selected_size && `Size ${item.selected_size}`, item.selected_colour].filter(Boolean).join(" · ")}`
                  : ""}
                <br />
                <span className="text-stone">
                  {item.quantity} × {formatMWK(item.unit_price)}
                </span>
              </p>
              <strong className="tabular-nums">{formatMWK(item.line_total)}</strong>
            </div>
          ))}
        </div>
        <div className="mt-5 space-y-2 border-t border-sand pt-4 text-sm">
          <p className="flex justify-between"><span>Subtotal</span><strong className="tabular-nums">{formatMWK(order.subtotal)}</strong></p>
          <p className="flex justify-between text-stone"><span>Delivery</span><span>{order.delivery_fee === null ? "To be confirmed" : formatMWK(order.delivery_fee)}</span></p>
          <p className="flex justify-between text-base"><strong>Total</strong><strong className="tabular-nums">{formatMWK(order.total)}</strong></p>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <ContinueToWhatsApp url={whatsappUrl} />
        <CopyReference reference={order.order_number} />
        <Link className="min-h-12 rounded-full border border-ink px-5 py-3 text-sm font-semibold" href="/shop">
          Continue shopping
        </Link>
      </div>

      <p className="mt-6 text-xs text-stone">
        Keep this reference. The page is visible in this browser for two hours. Message the shop with {order.order_number} if anything changes.
      </p>
    </div>
  );
}
