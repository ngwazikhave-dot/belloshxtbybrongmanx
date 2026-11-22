import { createSupabaseServerClient } from "@/lib/supabase/server";

export type StoreProduct = { id: string; slug: string; name: string; description: string; price: number; original_price: number | null; condition: string; stock_quantity: number; category: { name: string; slug: string } | null; product_images: { image_url: string; alt: string }[]; product_variants: { id: string; size: string | null; colour: string | null; stock_quantity: number; price_override: number | null; is_active: boolean }[] };
export type StoreCategory = { id: string; name: string; slug: string; description: string | null; image_url: string | null; sort_order: number };

const productSelect = "id,slug,name,description,price,original_price,condition,stock_quantity,category:categories(name,slug),product_images(image_url,alt,display_order),product_variants(id,size,colour,stock_quantity,price_override,is_active)";

export async function getActiveCategories(): Promise<StoreCategory[]> {
  const supabase = createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase.from("categories").select("id,name,slug,description,image_url,sort_order").eq("is_active", true).order("sort_order");
  return (data ?? []) as StoreCategory[];
}

export async function getActiveProducts(options: { category?: string; limit?: number } = {}): Promise<StoreProduct[]> {
  const supabase = createSupabaseServerClient();
  if (!supabase) return [];
  let query = supabase.from("products").select(productSelect).eq("is_active", true).order("created_at", { ascending: false });
  if (options.category) query = query.eq("categories.slug", options.category);
  if (options.limit) query = query.limit(options.limit);
  const { data } = await query;
  return (data ?? []) as unknown as StoreProduct[];
}

export async function getActiveProduct(slug: string): Promise<StoreProduct | null> {
  const supabase = createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("products").select(productSelect).eq("is_active", true).eq("slug", slug).maybeSingle();
  return data as unknown as StoreProduct | null;
}
