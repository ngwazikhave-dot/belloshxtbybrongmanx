"use client";

import { useCart } from "@/components/cart/cart-provider";
import { toast } from "sonner";
import type { StoreProduct } from "@/lib/catalog-types";

export function QuickAddButton({ product, stock }: { product: StoreProduct; stock: number }) {
  const { addLine } = useCart();
  if (product.product_variants.length || stock <= 0) return null;

  return (
    <button
      type="button"
      onClick={() => {
        const added = addLine({ productId: product.id, variantId: null, quantity: 1 }, stock);
        if (added) toast.success("Added to bag");
        else toast(`Only ${stock} left`);
      }}
      className="mt-3 min-h-10 border border-brass px-3 text-[9px] font-semibold uppercase tracking-[.15em] text-brass transition-colors hover:bg-brass hover:text-[#101010]"
    >
      Quick add
    </button>
  );
}
