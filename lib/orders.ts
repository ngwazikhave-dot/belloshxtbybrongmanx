import { formatMWK } from "./money";

export type WhatsAppItem = {
  name: string;
  size?: string | null;
  colour?: string | null;
  quantity: number;
  unitPrice: number;
};

export type WhatsAppOrder = {
  reference: string;
  name: string;
  phone: string;
  area: string;
  address: string;
  items: WhatsAppItem[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  gpsUrl?: string | null;
  customerMapUrl?: string | null;
  altPhone?: string | null;
};

export function buildWhatsAppMessage(order: WhatsAppOrder) {
  const variant = (item: WhatsAppItem) => {
    const parts = [item.size && `Size ${item.size}`, item.colour].filter(Boolean);
    return parts.length ? ` — ${parts.join(" · ")}` : "";
  };

  const customer = [
    `Name: ${order.name}`,
    `Phone: ${order.phone}`,
    order.altPhone ? `Alt phone: ${order.altPhone}` : null,
    `Area: ${order.area}`,
    `Address: ${order.address}`,
  ].filter(Boolean);

  const items = order.items.flatMap((item) => [
    `${item.name}${variant(item)}`,
    `${item.quantity} × ${formatMWK(item.unitPrice)} = ${formatMWK(item.quantity * item.unitPrice)}`,
  ]);

  const delivery = order.deliveryFee === null ? "To be confirmed" : formatMWK(order.deliveryFee);
  const locationlines = order.gpsUrl
    ? ["", "LOCATION", order.gpsUrl, order.customerMapUrl && order.customerMapUrl !== order.gpsUrl ? `Customer map note: ${order.customerMapUrl}` : null].filter(
        (line): line is string => line !== null,
      )
    : [];

  const header = [
    "Hello BELLO$HXT by Brongman!",
    "",
    "I would like to place an order.",
    "",
    `Order reference: ${order.reference}`,
    "",
    "CUSTOMER",
    ...customer,
    "",
    "ITEMS",
  ];

  const totals = [
    "",
    `Subtotal: ${formatMWK(order.subtotal)}`,
    `Delivery: ${delivery}`,
    `Total: ${formatMWK(order.total)}`,
  ];

  const notes = ["", "NOTES", "Please confirm product availability and delivery.", "", "Thank you."];

  let text = [...header, ...items, ...totals, ...locationlines, ...notes].join("\n");

  if (encodeURIComponent(text).length > 1500) {
    const recordCount = order.items.reduce((count, item) => count + item.quantity, 0);
    const shortItems = [`See saved order ${order.reference} — ${recordCount} item${recordCount === 1 ? "" : "s"}.`];
    text = [...header, ...shortItems, ...totals, ...locationlines, ...notes].join("\n");
  }

  return text;
}

export function buildWhatsAppUrl(e164: string, text: string) {
  const number = e164.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
