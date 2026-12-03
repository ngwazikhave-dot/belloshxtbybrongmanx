"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { resolveCart } from "@/lib/actions/cart";
import { CART_KEY, cartCount, lineKey, readCart, writeCart, type CartItem, type CartLine } from "@/lib/cart";

type CartContextValue = {
  lines: CartLine[];
  items: CartItem[];
  count: number;
  subtotal: number;
  ready: boolean;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addLine: (line: CartLine, maxStock: number) => boolean;
  setQuantity: (line: CartLine, quantity: number) => void;
  removeLine: (line: CartLine) => void;
  clearCart: () => void;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const syncRevision = useRef(0);
  const sync = useCallback(async (nextLines: CartLine[], announce: boolean) => {
    const revision = ++syncRevision.current;
    if (!nextLines.length) {
      setItems([]);
      return;
    }
    try {
      const result = await resolveCart(nextLines);
      if (revision !== syncRevision.current) return;
      const canonical = result.items.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity }));
      setItems(result.items);
      setLines(canonical);
      writeCart(canonical);
      if (announce && result.removed > 0) toast("An item is no longer available and was removed");
    } catch {
      // Keep the last saved guest-cart edits intact when catalogue resolution is temporarily unavailable.
    }
  }, []);

  useEffect(() => {
    let active = true;
    const hydrationTimer = window.setTimeout(() => {
      const initial = readCart();
      setLines(initial);
      void sync(initial, true).finally(() => {
        if (active) setReady(true);
      });
    }, 0);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== CART_KEY) return;
      const next = readCart();
      setLines(next);
      void sync(next, false);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.clearTimeout(hydrationTimer);
      syncRevision.current += 1;
      window.removeEventListener("storage", onStorage);
    };
  }, [sync]);

  const addLine = useCallback(
    (line: CartLine, maxStock: number) => {
      const current = lines;
      const key = lineKey(line);
      const existing = current.find((item) => lineKey(item) === key);
      const nextQuantity = existing ? Math.min(existing.quantity + line.quantity, maxStock) : Math.min(line.quantity, maxStock);
      const capped = nextQuantity <= (existing?.quantity ?? 0) || nextQuantity < line.quantity;
      const next = existing
        ? current.map((item) => (lineKey(item) === key ? { ...item, quantity: nextQuantity } : item))
        : [...current, { ...line, quantity: nextQuantity }];
      setLines(next);
      writeCart(next);
      void sync(next, false);
      setDrawerOpen(true);
      return !capped;
    },
    [lines, sync],
  );

  const setQuantity = useCallback(
    (line: CartLine, quantity: number) => {
      const key = lineKey(line);
      const item = items.find((entry) => lineKey(entry) === key);
      const cap = item?.maxStock ?? quantity;
      const next = lines
        .map((entry) => (lineKey(entry) === key ? { ...entry, quantity: Math.max(0, Math.min(quantity, cap)) } : entry))
        .filter((entry) => entry.quantity > 0);
      setLines(next);
      writeCart(next);
      void sync(next, false);
    },
    [items, lines, sync],
  );

  const removeLine = useCallback(
    (line: CartLine) => {
      const next = lines.filter((entry) => lineKey(entry) !== lineKey(line));
      setLines(next);
      writeCart(next);
      void sync(next, false);
    },
    [lines, sync],
  );

  const clearCart = useCallback(() => {
    syncRevision.current += 1;
    setLines([]);
    setItems([]);
    writeCart([]);
  }, []);

  const refresh = useCallback(async () => {
    await sync(readCart(), true);
  }, [sync]);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
    return {
      lines,
      items,
      count: cartCount(lines),
      subtotal,
      ready,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addLine,
      setQuantity,
      removeLine,
      clearCart,
      refresh,
    };
  }, [addLine, clearCart, drawerOpen, items, lines, ready, refresh, removeLine, setQuantity]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
