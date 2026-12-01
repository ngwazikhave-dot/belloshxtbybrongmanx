import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { StoreSettings } from "@/lib/catalog-types";
import { defaultSettings } from "@/lib/catalog-types";

function tryAdminClient() {
  try {
    return createSupabaseAdminClient();
  } catch {
    return null;
  }
}

export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string;
  price: number;
  original_price: number | null;
  condition: string;
  verified_authentic: boolean;
  specifications: Record<string, unknown>;
  measurements: Record<string, unknown>;
  stock_quantity: number;
  popularity_rank: number;
  featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  category: { id: string; name: string; slug: string } | null;
  product_images: { id: string; image_url: string; alt: string; display_order: number }[];
  product_variants: {
    id: string;
    size: string | null;
    colour: string | null;
    stock_quantity: number;
    price_override: number | null;
    image_url: string | null;
    is_active: boolean;
    sort_order: number;
  }[];
};

export type AdminOrderRow = {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  delivery_fee: number | null;
  total: number;
  city: string;
  created_at: string;
  customer: { id: string; full_name: string; phone_e164: string; phone_local: string } | null;
  order_items: { quantity: number }[];
};

const adminProductSelect =
  "id,name,slug,description,category_id,price,original_price,condition,verified_authentic,specifications,measurements,stock_quantity,popularity_rank,featured,is_new_arrival,is_best_seller,is_active,created_at,updated_at,category:categories(id,name,slug),product_images(id,image_url,alt,display_order),product_variants(id,size,colour,stock_quantity,price_override,image_url,is_active,sort_order)";

export async function adminListCategories() {
  const client = tryAdminClient();
  if (!client) return [];
  const { data } = await client.from("categories").select("id,name,slug,description,image_url,sort_order,is_active,created_at").order("sort_order").order("name");
  return data ?? [];
}

export async function adminListProducts(filters: { q?: string; category?: string; active?: string }) {
  const client = tryAdminClient();
  if (!client) return [];
  let query = client.from("products").select(adminProductSelect).order("updated_at", { ascending: false }).limit(200);
  if (filters.q) query = query.ilike("name", `%${filters.q}%`);
  if (filters.category) query = query.eq("category_id", filters.category);
  if (filters.active === "active") query = query.eq("is_active", true);
  if (filters.active === "hidden") query = query.eq("is_active", false);
  const { data } = await query;
  return ((data ?? []) as unknown as AdminProductRow[]).map((product) => ({
    ...product,
    product_images: [...product.product_images].sort((a, b) => a.display_order - b.display_order),
    product_variants: [...product.product_variants].sort((a, b) => a.sort_order - b.sort_order),
  }));
}

export async function adminGetProduct(id: string): Promise<AdminProductRow | null> {
  const client = tryAdminClient();
  if (!client) return null;
  const { data } = await client.from("products").select(adminProductSelect).eq("id", id).maybeSingle();
  return (data as unknown as AdminProductRow | null) ?? null;
}

export async function adminListOrders(filters: { q?: string; status?: string; from?: string; to?: string }) {
  const client = tryAdminClient();
  if (!client) return [];
  const search = (filters.q ?? "").trim().toLowerCase();
  const pageSize = search ? 1000 : 300;
  const matches: AdminOrderRow[] = [];
  let offset = 0;

  while (true) {
    let query = client
      .from("orders")
      .select("id,order_number,status,subtotal,delivery_fee,total,city,created_at,customer:customers(id,full_name,phone_e164,phone_local),order_items(quantity)")
      .order("created_at", { ascending: false })
      .order("id", { ascending: true });
    if (filters.status) query = query.eq("status", filters.status);
    if (filters.from) query = query.gte("created_at", `${filters.from}T00:00:00+02:00`);
    if (filters.to) query = query.lte("created_at", `${filters.to}T23:59:59+02:00`);

    const { data, error } = await query.range(offset, offset + pageSize - 1);
    if (error) return [];
    const page = (data ?? []) as unknown as AdminOrderRow[];
    if (!search) return page.slice(0, 300);

    matches.push(
      ...page.filter(
        (order) =>
          order.order_number.toLowerCase().includes(search) ||
          order.customer?.full_name.toLowerCase().includes(search) ||
          order.customer?.phone_e164.includes(search) ||
          order.customer?.phone_local.includes(search),
      ),
    );
    if (matches.length >= 300) return matches.slice(0, 300);
    if (page.length < pageSize) return matches;
    offset += pageSize;
  }
}

export async function adminGetOrder(orderNumber: string) {
  const client = tryAdminClient();
  if (!client) return null;
  const { data } = await client
    .from("orders")
    .select(
      "id,order_number,status,cancel_reason,internal_notes,subtotal,delivery_fee,total,delivery_address,city,latitude,longitude,google_maps_url,customer_map_url,delivery_instructions,created_at,updated_at,customer:customers(id,full_name,phone_e164,phone_local,alternative_phone_e164,email),order_items(id,product_name_snapshot,selected_size,selected_colour,quantity,unit_price,line_total)",
    )
    .eq("order_number", orderNumber)
    .maybeSingle();
  return data as unknown as
    | {
        id: string;
        order_number: string;
        status: string;
        cancel_reason: string | null;
        internal_notes: string | null;
        subtotal: number;
        delivery_fee: number | null;
        total: number;
        delivery_address: string;
        city: string;
        latitude: number | null;
        longitude: number | null;
        google_maps_url: string | null;
        customer_map_url: string | null;
        delivery_instructions: string | null;
        created_at: string;
        updated_at: string;
        customer: { id: string; full_name: string; phone_e164: string; phone_local: string; alternative_phone_e164: string | null; email: string | null } | null;
        order_items: {
          id: string;
          product_name_snapshot: string;
          selected_size: string | null;
          selected_colour: string | null;
          quantity: number;
          unit_price: number;
          line_total: number;
        }[];
      }
    | null;
}

export async function adminDashboard() {
  const client = tryAdminClient();
  if (!client) {
    return {
      productsTotal: 0,
      productsActive: 0,
      outOfStock: 0,
      ordersByStatus: Object.fromEntries(
        ["pending_confirmation", "confirmed", "processing", "dispatched", "delivered", "completed", "cancelled"].map((status) => [status, 0]),
      ) as Record<string, number>,
      gross: 0,
      recent: [] as { id: string; order_number: string; status: string; total: number; created_at: string; customer: { full_name: string; phone_e164: string } | null }[],
    };
  }
  const [{ data: products }, { data: orders }] = await Promise.all([
    client.from("products").select("id,is_active,stock_quantity,product_variants(stock_quantity,is_active)").limit(5000),
    client.from("orders").select("id,order_number,status,total,created_at,customer:customers(full_name,phone_e164)").order("created_at", { ascending: false }).limit(2000),
  ]);

  const productRows = (products ?? []) as unknown as {
    id: string;
    is_active: boolean;
    stock_quantity: number;
    product_variants: { stock_quantity: number; is_active: boolean }[];
  }[];
  const orderRows = (orders ?? []) as unknown as { id: string; order_number: string; status: string; total: number; created_at: string; customer: { full_name: string; phone_e164: string } | null }[];

  const stockFor = (product: (typeof productRows)[number]) => {
    const variants = product.product_variants.filter((variant) => variant.is_active);
    return variants.length ? variants.reduce((total, variant) => total + variant.stock_quantity, 0) : product.stock_quantity;
  };
  const byStatus = Object.fromEntries(
    ["pending_confirmation", "confirmed", "processing", "dispatched", "delivered", "completed", "cancelled"].map((status) => [status, orderRows.filter((order) => order.status === status).length]),
  ) as Record<string, number>;

  return {
    productsTotal: productRows.length,
    productsActive: productRows.filter((product) => product.is_active).length,
    outOfStock: productRows.filter((product) => stockFor(product) === 0).length,
    ordersByStatus: byStatus,
    gross: orderRows.filter((order) => order.status !== "cancelled").reduce((total, order) => total + order.total, 0),
    recent: orderRows.slice(0, 8),
  };
}

export async function adminGetSettings(): Promise<StoreSettings> {
  const client = tryAdminClient();
  if (!client) return defaultSettings;
  const { data } = await client.from("store_settings").select("*").eq("id", true).single();
  return data as StoreSettings;
}

export async function adminGetSlides() {
  const client = tryAdminClient();
  if (!client) return [];
  const { data } = await client
    .from("homepage_slides")
    .select("id,image_url,alt,title,subtitle,href,placement,sort_order,is_active")
    .order("sort_order");
  return data ?? [];
}
