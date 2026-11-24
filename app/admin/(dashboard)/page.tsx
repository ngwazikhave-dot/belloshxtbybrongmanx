import Link from "next/link";
import { adminDashboard } from "@/lib/admin-data";
import { formatMWK, formatOrderDate } from "@/lib/money";
import { requireAdminPage } from "@/lib/auth";

const statusLabels: Record<string, string> = {
  pending_confirmation: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default async function AdminOverviewPage() {
  await requireAdminPage();
  const data = await adminDashboard();

  const cards = [
    { label: "Products total", value: data.productsTotal, href: "/admin/products" },
    { label: "Active", value: data.productsActive, href: "/admin/products?active=active" },
    { label: "Out of stock", value: data.outOfStock, href: "/admin/products" },
    { label: "Gross value", value: formatMWK(data.gross), href: "/admin/orders" },
  ];

  return (
    <div>
      <p className="text-xs font-semibold tracking-[.18em] text-brass">OVERVIEW</p>
      <h1 className="mt-2 font-display text-4xl">The shop today.</h1>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="rounded-[16px] border border-sand bg-card p-4">
            <p className="text-xs text-stone">{card.label}</p>
            <p className="mt-2 font-display text-2xl tabular-nums">{card.value}</p>
          </Link>
        ))}
      </div>
      <p className="mt-2 text-xs text-stone">Gross value excludes cancelled orders and unquoted delivery.</p>

      <h2 className="mt-8 font-display text-2xl">Orders by status</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {Object.entries(data.ordersByStatus).map(([status, count]) => (
          <Link key={status} href={`/admin/orders?status=${status}`} className="rounded-[14px] border border-sand bg-card p-3">
            <p className="text-[11px] text-stone">{statusLabels[status] ?? status}</p>
            <p className="mt-1 font-display text-xl tabular-nums">{count}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex items-end justify-between">
        <h2 className="font-display text-2xl">Recent orders</h2>
        <Link href="/admin/orders" className="text-sm underline underline-offset-4">All orders</Link>
      </div>
      {data.recent.length ? (
        <div className="mt-3 overflow-hidden rounded-[16px] border border-sand bg-card">
          <div className="hidden grid-cols-[1fr_1.4fr_1fr_1fr] gap-3 border-b border-sand px-4 py-2 text-xs text-stone md:grid">
            <span>Reference</span><span>Customer</span><span>Status</span><span className="text-right">Total</span>
          </div>
          {data.recent.map((order) => (
            <Link key={order.id} href={`/admin/orders/${order.order_number}`} className="grid gap-1 border-b border-sand px-4 py-3 text-sm last:border-b-0 md:grid-cols-[1fr_1.4fr_1fr_1fr] md:items-center md:gap-3">
              <span className="font-medium">{order.order_number}</span>
              <span>{order.customer?.full_name ?? "—"}<span className="block text-xs text-stone md:hidden">{formatOrderDate(order.created_at)}</span></span>
              <span><span className="rounded-full border border-sand px-2 py-1 text-xs">{statusLabels[order.status] ?? order.status}</span></span>
              <span className="tabular-nums md:text-right">{formatMWK(order.total)}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-[16px] border border-dashed border-sand bg-card p-6 text-sm text-stone">No orders yet. When a shopper checks out, the saved order appears here.</p>
      )}
    </div>
  );
}
