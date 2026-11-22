import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatMWK } from "@/lib/phone";
import { StoreFooter, StoreHeader } from "@/components/layout/store-chrome";

type OrderRecord = { order_number: string; subtotal: number; delivery_fee: number | null; total: number; status: string; order_items: { id: string; product_name_snapshot: string; selected_size: string | null; selected_colour: string | null; quantity: number; line_total: number }[] };

export const instant = false;

export default async function OrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const cookieStore = await cookies();
  if (cookieStore.get("bello-order")?.value !== orderNumber) notFound();
  let order: OrderRecord | null = null;
  let whatsappUrl = "";
  try {
    const client = createSupabaseAdminClient();
    const { data } = await client.from("orders").select("order_number,subtotal,delivery_fee,total,status,order_items(id,product_name_snapshot,selected_size,selected_colour,quantity,line_total)").eq("order_number", orderNumber).maybeSingle();
    const { data: settings } = await client.from("store_settings").select("whatsapp_e164").eq("id", true).single();
    order = data as unknown as OrderRecord | null;
    if (settings?.whatsapp_e164) whatsappUrl = `https://wa.me/${settings.whatsapp_e164.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello Bello Shit by Brongman!\n\nI would like to place an order.\n\nOrder reference: ${orderNumber}`)}`;
  } catch { notFound(); }
  if (!order) notFound();
  return <><StoreHeader /><main className="mx-auto max-w-2xl px-4 py-12 sm:px-6"><p className="text-xs font-semibold tracking-[.18em] text-brass">ORDER SAVED</p><h1 className="mt-2 font-display text-5xl">{order.order_number}</h1><p className="mt-4 rounded-xl border border-sand bg-card p-4 text-sm"><strong>Pending confirmation.</strong> Opening WhatsApp does not mark this order paid. We confirm availability on WhatsApp.</p><section className="mt-7 rounded-[20px] border border-sand bg-card p-5"><h2 className="font-display text-2xl">Your order</h2><div className="mt-4 space-y-4">{order.order_items.map((item) => <div key={item.id} className="flex justify-between gap-4 text-sm"><p>{item.product_name_snapshot}{item.selected_size || item.selected_colour ? ` — ${[item.selected_size && `Size ${item.selected_size}`, item.selected_colour].filter(Boolean).join(" · ")}` : ""}<br /><span className="text-stone">{item.quantity} item{item.quantity === 1 ? "" : "s"}</span></p><strong className="tabular-nums">{formatMWK(item.line_total)}</strong></div>)}</div><div className="mt-5 space-y-2 border-t border-sand pt-4 text-sm"><p className="flex justify-between"><span>Subtotal</span><strong>{formatMWK(order.subtotal)}</strong></p><p className="flex justify-between text-stone"><span>Delivery</span><span>{order.delivery_fee === null ? "To be confirmed" : formatMWK(order.delivery_fee)}</span></p><p className="flex justify-between text-base"><strong>Total</strong><strong>{formatMWK(order.total)}</strong></p></div></section><div className="mt-6 flex flex-wrap gap-3">{whatsappUrl && <a className="min-h-12 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper" href={whatsappUrl}>Continue to WhatsApp</a>}<Link className="min-h-12 rounded-full border border-ink px-5 py-3 text-sm font-semibold" href="/shop">Continue shopping</Link></div></main><StoreFooter /></>;
}
