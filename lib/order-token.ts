import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { orderCookieSecret } from "@/lib/order-token-secret";

export function orderCookieName(orderNumber: string) {
  return `bello-order-${orderNumber}`;
}

export function orderCookieToken(orderNumber: string) {
  return createHmac("sha256", orderCookieSecret()).update(orderNumber).digest("hex");
}

export function verifyOrderCookie(orderNumber: string, token: string | undefined) {
  if (!token) return false;
  let expected: string;
  try {
    expected = orderCookieToken(orderNumber);
  } catch {
    return false;
  }
  const givenBuffer = Buffer.from(token);
  const expectedBuffer = Buffer.from(expected);
  return givenBuffer.length === expectedBuffer.length && timingSafeEqual(givenBuffer, expectedBuffer);
}
