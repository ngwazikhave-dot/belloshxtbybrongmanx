import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

const secret = process.env.ORDER_COOKIE_SECRET || process.env.ORDER_IP_SALT || "bello-dev-secret";

export function orderCookieName(orderNumber: string) {
  return `bello-order-${orderNumber}`;
}

export function orderCookieToken(orderNumber: string) {
  return createHmac("sha256", secret).update(orderNumber).digest("hex");
}

export function verifyOrderCookie(orderNumber: string, token: string | undefined) {
  if (!token) return false;
  const expected = orderCookieToken(orderNumber);
  const givenBuffer = Buffer.from(token);
  const expectedBuffer = Buffer.from(expected);
  return givenBuffer.length === expectedBuffer.length && timingSafeEqual(givenBuffer, expectedBuffer);
}
