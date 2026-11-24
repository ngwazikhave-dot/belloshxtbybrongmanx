import Link from "next/link";
import { notFound } from "next/navigation";
import { adminGetOrder } from "@/lib/admin-data";
import { OrderNoteForm, OrderStatusControl } from "@/components/admin/order-status";
import { formatMWK, formatOrderDate } from "@/lib/money";
import { requireAdminPage } from "@/lib/auth";

const labels: Record<string, string> = {
  pending_confirmation: "Pending confirmation",
  confirmed: "Confirmed",
  processing: "Processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  await requireAdminPage();
  const { orderNumber } = await params;
  const order = await adminGetOrder(orderNumber);
  if (!order) notFound();

  const first = order.customer?.full_name.split(" ")[0] ?? "there";
  const whatsapp = order.customer
    ? `https://wa.me/${order.customer.phone_e164.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${first}, this is BELLO$HXT by Brongman about order ${order.order_number}.`)}`
    : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/admin/orders" className="text-sm underline underline-offset-4">Orders</Link>
          <h1 className="mt-2 font-display text-4xl">{order.order_number}</h1>
          <p className="mt-1 text-sm text-stone">{formatOrderDate(order.created_at)} · <span className="rounded-full border border-sand px-2 py-0.5 text-xs">{labels[order.status] ?? order.status}</span></p>
        </div>
        {whatsapp ? <a href={whatsapp} target="_blank" rel="noreferrer" className="min-h-11 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-paper">WhatsApp customer</a> : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[16px] border border-sand bg-card p-4">
          <h2 className="font-display text-xl">Customer and delivery</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="text-stone">Name</dt><dd>{order.customer?.full_name ?? "—"}</dd></div>
            <div><dt className="text-stone">Phone</dt><dd>{order.customer?.phone_local ?? "—"}</dd></div>
            {order.customer?.alternative_phone_e164 ? <div><dt className="text-stone">Alternative phone</dt><dd>{order.customer.alternative_phone_e164}</dd></div> : null}
            {order.customer?.email ? <div><dt className="text-stone">Email</dt><dd>{order.customer.email}</dd></div> : null}
            <div><dt className="text-stone">Area</dt><dd>{order.city}</dd></div>
            <div><dt className="text-stone">Address</dt><dd className="whitespace-pre-line">{order.delivery_address}</dd></div>
            {order.delivery_instructions ? <div><dt className="text-stone">Instructions</dt><dd className="whitespace-pre-line">{order.delivery_instructions}</dd></div> : null}
          </dl>
          <div className="mt-3 space-y-2 text-sm">
            {order.google_maps_url ? <a href={order.google_maps_url} target="_blank" rel="noreferrer" className="block underline underline-offset-4">GPS pin on Google Maps</a> : null}
            {order.customer_map_url ? <a href={order.customer_map_url} target="_blank" rel="noreferrer" className="block underline underline-offset-4">Customer map link</a> : null}
            {!order.google_maps_url && !order.customer_map_url ? <p className="text-stone">No map link supplied.</p> : null}
          </div>
        </section>

        <section className="rounded-[16px] border border-sand bg-card p-4">
          <h2 className="font-display text-xl">Items</h2>
          <div className="mt-3 space-y-3 text-sm">
            {order.order_items.map((item) => (
              <div key={item.id} className="flex justify-between gap-3">
                <p>
                  {item.product_name_snapshot}
                  {item.selected_size || item.selected_colour ? ` — ${[item.selected_size && `Size ${item.selected_size}`, item.selected_colour].filter(Boolean).join(" · ")}` : ""}
                  <br /><span className="text-stone">{item.quantity} × {formatMWK(item.unit_price)}</span>
                </p>
                <strong className="shrink-0 tabular-nums">{formatMWK(item.line_total)}</strong>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t border-sand pt-3 text-sm">
            <p className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{formatMWK(order.subtotal)}</span></p>
            <p className="flex justify-between text-stone"><span>Delivery</span><span>{order.delivery_fee === null ? "To be confirmed" : formatMWK(order.delivery_fee)}</span></p>
            <p className="flex justify-between text-base"><strong>Total</strong><span className="tabular-nums">{formatMWK(order.total)}</span></p>
          </div>
        </section>

        <section className="rounded-[16px] border border-sand bg-card p-4">
          <h2 className="font-display text-xl">Status</h2>
          <OrderStatusControl orderId={order.id} status={order.status} />
          {order.cancel_reason ? <p className="mt-3 text-sm text-sale">Cancelled: {order.cancel_reason.replaceAll("_", " ")}</p> : null}
        </section>

        <section className="rounded-[16px] border border-sand bg-card p-4">
          <h2 className="font-display text-xl">Internal notes</h2>
          <OrderNoteForm orderId={order.id} note={order.internal_notes ?? ""} />
        </section>
      </div>
    </div>
  );
}
