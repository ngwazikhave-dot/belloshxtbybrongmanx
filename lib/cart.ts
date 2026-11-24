export type CartLine = {
  productId: string;
  variantId: string | null;
  quantity: number;
};

export type CartItem = CartLine & {
  name: string;
  slug: string;
  image: string | null;
  alt: string;
  variantLabel: string;
  unitPrice: number;
  maxStock: number;
};

export const CART_KEY = "bello.cart.v1";

export function lineKey(line: Pick<CartLine, "productId" | "variantId">) {
  return `${line.productId}:${line.variantId ?? "none"}`;
}

export function readCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(CART_KEY) || '{"version":1,"lines":[]}') as {
      version?: number;
      lines?: CartLine[];
    };
    if (parsed.version !== 1 || !Array.isArray(parsed.lines)) return [];
    return parsed.lines.filter(
      (line) =>
        typeof line?.productId === "string" &&
        (line.variantId === null || typeof line.variantId === "string") &&
        Number.isInteger(line.quantity) &&
        line.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_KEY, JSON.stringify({ version: 1, lines }));
  window.dispatchEvent(new Event("bello-cart"));
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((total, line) => total + line.quantity, 0);
}
