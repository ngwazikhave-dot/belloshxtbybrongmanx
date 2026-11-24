const encoder = new TextEncoder();

function secret() {
  return process.env.ORDER_COOKIE_SECRET || process.env.ORDER_IP_SALT || "bello-dev-secret";
}

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hmac(orderNumber: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(orderNumber)));
}

export function orderCookieNameEdge(orderNumber: string) {
  return `bello-order-${orderNumber}`;
}

/** Edge-safe mirror of orderCookieToken() for the proxy layer. */
export async function verifyOrderCookieEdge(orderNumber: string, token: string | undefined) {
  if (!token) return false;
  const expected = await hmac(orderNumber);
  if (token.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < token.length; index += 1) {
    mismatch |= token.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return mismatch === 0;
}
