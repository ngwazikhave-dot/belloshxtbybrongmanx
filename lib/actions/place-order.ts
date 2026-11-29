"use server";

import { cookies, headers } from "next/headers";
import { createHash } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { normalizeMalawiPhone } from "@/lib/phone";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout";
import { orderCookieName, orderCookieToken } from "@/lib/order-token";
import { orderCookieSecret, orderIpSalt } from "@/lib/order-token-secret";

export async function placeOrder(input: CheckoutInput) {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "We couldn’t save that. Nothing was sent. Try again." };
  try {
    orderCookieSecret();
    orderIpSalt();
  } catch {
    return { ok: false as const, error: "Ordering is temporarily unavailable. Please contact the store." };
  }
  let phone;
  let alternativePhone: ReturnType<typeof normalizeMalawiPhone> | null = null;
  try { phone = normalizeMalawiPhone(parsed.data.phone); if (parsed.data.alternativePhone) alternativePhone = normalizeMalawiPhone(parsed.data.alternativePhone); }
  catch { return { ok: false as const, error: "Enter a Malawi mobile number" }; }
  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = createHash("sha256").update(`${orderIpSalt()}:${ip}`).digest("hex");
  const gpsUrl = parsed.data.latitude !== undefined && parsed.data.longitude !== undefined ? `https://www.google.com/maps?q=${parsed.data.latitude.toFixed(6)},${parsed.data.longitude.toFixed(6)}` : null;
  try {
    const client = createSupabaseAdminClient();
    const { data, error } = await client.rpc("place_order", { payload: {
      idempotency_key: parsed.data.idempotencyKey, full_name: parsed.data.fullName, phone_e164: phone.e164, phone_local: phone.local,
      alternative_phone_e164: alternativePhone?.e164 ?? "", email: parsed.data.email ?? "", delivery_address: parsed.data.deliveryAddress,
      city: parsed.data.city === "Other" ? parsed.data.otherCity : parsed.data.city, delivery_instructions: parsed.data.deliveryInstructions ?? "",
      latitude: parsed.data.latitude?.toFixed(6) ?? "", longitude: parsed.data.longitude?.toFixed(6) ?? "", google_maps_url: gpsUrl ?? "", customer_map_url: parsed.data.customerMapUrl ?? "",
      lines: parsed.data.lines.map((line) => ({ product_id: line.productId, variant_id: line.variantId, quantity: line.quantity })),
    }, client_ip_hash: ipHash });
    if (error || !data?.[0]) throw new Error(error?.message);
    const order = data[0] as { order_number: string; whatsapp_e164: string };
    const cookieStore = await cookies();
    cookieStore.set(orderCookieName(order.order_number), orderCookieToken(order.order_number), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 2,
      path: `/order/${order.order_number}`,
    });
    return { ok: true as const, orderNumber: order.order_number, whatsappNumber: order.whatsapp_e164 };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return { ok: false as const, error: message.includes("RATE_LIMIT") ? "Too many attempts. Wait a while and try again." : message.includes("UNAVAILABLE") ? "One or more items are no longer available. Review your bag." : "We couldn’t save that. Nothing was sent. Try again." };
  }
}
