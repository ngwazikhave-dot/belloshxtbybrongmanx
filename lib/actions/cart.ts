"use server";

import { createSupabasePublicClient } from "@/lib/supabase/server";
import type { CartItem, CartLine } from "@/lib/cart";
import { variantLabel } from "@/lib/storefront";

type ResolveResult = { items: CartItem[]; removed: number };

export async function resolveCart(lines: CartLine[]): Promise<ResolveResult> {
  if (!lines.length) return { items: [], removed: 0 };
  const supabase = createSupabasePublicClient();
  if (!supabase) throw new Error("Cart catalogue resolution unavailable");

  const productIds = [...new Set(lines.map((line) => line.productId))];
  const { data, error } = await supabase
    .from("products")
    .select(
      "id,slug,name,price,is_active,stock_quantity,product_images(image_url,alt,display_order),product_variants(id,size,colour,stock_quantity,price_override,is_active)",
    )
    .in("id", productIds)
    .eq("is_active", true);
  if (error) throw new Error("Cart catalogue resolution failed");

  type Row = {
    id: string;
    slug: string;
    name: string;
    price: number;
    stock_quantity: number;
    product_images: { image_url: string; alt: string; display_order: number }[];
    product_variants: {
      id: string;
      size: string | null;
      colour: string | null;
      stock_quantity: number;
      price_override: number | null;
      is_active: boolean;
    }[];
  };

  const products = new Map(((data ?? []) as unknown as Row[]).map((row) => [row.id, row]));
  const items: CartItem[] = [];
  let removed = 0;

  for (const line of lines) {
    const product = products.get(line.productId);
    if (!product) {
      removed += 1;
      continue;
    }
    const variants = product.product_variants.filter((variant) => variant.is_active);
    let maxStock = product.stock_quantity;
    let unitPrice = product.price;
    let selected: Row["product_variants"][number] | undefined;

    if (line.variantId) {
      selected = variants.find((variant) => variant.id === line.variantId);
      if (!selected) {
        removed += 1;
        continue;
      }
      maxStock = selected.stock_quantity;
      unitPrice = selected.price_override ?? product.price;
    } else if (variants.length) {
      removed += 1;
      continue;
    }

    if (maxStock <= 0) {
      removed += 1;
      continue;
    }

    const image = [...product.product_images].sort((a, b) => a.display_order - b.display_order)[0];
    items.push({
      productId: product.id,
      variantId: line.variantId,
      quantity: Math.min(line.quantity, maxStock),
      name: product.name,
      slug: product.slug,
      image: image?.image_url ?? null,
      alt: image?.alt || product.name,
      variantLabel: selected ? variantLabel({ ...selected, sort_order: 0, image_url: null, is_active: true }) : "",
      unitPrice,
      maxStock,
    });
  }

  return { items, removed };
}
