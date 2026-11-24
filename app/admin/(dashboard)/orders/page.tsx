import Link from "next/link";
import { adminListOrders } from "@/lib/admin-data";
import { formatMWK, formatOrderDate } from "@/lib/money";
import { requireAdminPage } from "@/lib/auth";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const statuses = ["pending_confirmation", "confirmed", "processing", "dispatched", "delivered", "completed", "cancelled"];
const labels: Record<string, string> = {
  pending_confirmation: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default async function AdminOrdersPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminPage();
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q : "";
  const status = typeof raw.status === "string" ? raw.status : "";
  const from = typeof raw.from === "string" ? raw.from : "";
  const to = typeof raw.to === "string" ? raw.to : "";
  const orders = await adminListOrders({ q, status, from, to });

  return (
    <div>
      <p className="text-xs font-semibold tracking-[.18em] text-brass">ORDERS</p>
      <h1 className="mt-2 font-display text-4xl">Orders</h1>

      <form className="mt-5 grid gap-2 rounded-[16px] border border-sand bg-card p-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <input name="q" defaultValue={q} placeholder="Reference, name, or phone" className="min-h-11 rounded-xl border border-sand bg-paper px-3 text-sm" aria-label="Search orders" />
        <select name="status" defaultValue={status} className="min-h-11 rounded-xl border border-sand bg-paper px-3 text-sm" aria-label="Filter status">
          <option value="">All statuses</option>
          {statuses.map((value) => <option key={value} value={value}>{labels[value]}</option>)}
        </select>
        <input type="date" name="from" defaultValue={from} className="min-h-11 rounded-xl border border-sand bg-paper px-3 text-sm" aria-label="From date" />
        <input type="date" name="to" defaultValue={to} className="min-h-11 rounded-xl border border-sand bg-paper px-3 text-sm" aria-label="To date" />
        <button className="min-h-11 rounded-xl border border-ink px-4 text-sm">Filter</button>
      </form>

      {orders.length ? (
        <>
          <div className="mt-4 space-y-2 md:hidden">
            {orders.map((order) => (
              <Link key={order.id} href={`/admin/orders/${order.order_number}`} className="block rounded-[16px] border border-sand bg-card p-3 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="font-medium">{order.order_number}</span>
                  <span className="rounded-full border border-sand px-2 py-0.5 text-xs">{labels[order.status] ?? order.status}</span>
                </div>
                <p className="mt-1 text-xs text-stone">{order.customer?.full_name ?? "—"} · {order.customer?.phone_local ?? "—"}</p>
                <div className="mt-2 flex justify-between text-xs text-stone">
                  <span>{order.order_items.reduce((total, item) => total + item.quantity, 0)} items · {formatOrderDate(order.created_at)}</span>
                  <strong className="text-ink">{formatMWK(order.total)}</strong>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-4 hidden overflow-x-auto rounded-[16px] border border-sand bg-card md:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-sand text-xs text-stone">
                <tr>
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">City</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-sand last:border-b-0">
                    <td className="px-4 py-3"><Link href={`/admin/orders/${order.order_number}`} className="font-medium underline underline-offset-4">{order.order_number}</Link></td>
                    <td className="px-4 py-3 text-stone">{formatOrderDate(order.created_at)}</td>
                    <td className="px-4 py-3">{order.customer?.full_name ?? "—"}</td>
                    <td className="px-4 py-3 text-stone">{order.customer?.phone_local ?? "—"}</td>
                    <td className="px-4 py-3 tabular-nums">{order.order_items.reduce((total, item) => total + item.quantity, 0)}</td>
                    <td className="px-4 py-3 text-stone">{order.city}</td>
                    <td className="px-4 py-3 tabular-nums">{formatMWK(order.total)}</td>
                    <td className="px-4 py-3"><span className="rounded-full border border-sand px-2 py-1 text-xs">{labels[order.status] ?? order.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="mt-4 rounded-[16px] border border-dashed border-sand bg-card p-8 text-sm text-stone">No orders match these filters.</p>
      )}
    </div>
  );
}
