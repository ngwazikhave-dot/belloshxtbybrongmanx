import { connection } from "next/server";
import { productStock } from "@/lib/catalog-types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import {
  defaultSettings,
  type HomepageSlide,
  type StoreCategory,
  type StoreProduct,
  type StoreSettings,
} from "@/lib/catalog-types";

export type {
  HomepageSlide,
  StoreCategory,
  StoreImage,
  StoreProduct,
  StoreSettings,
  StoreVariant,
} from "@/lib/catalog-types";
export {
  defaultSettings,
  productConditionLabel,
  productPrimaryImage,
  productStock,
  productUnitPrice,
  productVariantStock,
  variantLabel,
} from "@/lib/catalog-types";

const productSelect =
  "id,slug,name,description,price,original_price,condition,verified_authentic,specifications,measurements,stock_quantity,popularity_rank,featured,is_new_arrival,is_best_seller,created_at,category:categories(id,name,slug),product_images(id,image_url,alt,display_order),product_variants(id,size,colour,stock_quantity,price_override,image_url,is_active,sort_order)";

function normaliseProduct(raw: Record<string, unknown>): StoreProduct {
  const product = raw as unknown as StoreProduct;
  product.product_images = [...(product.product_images ?? [])].sort((a, b) => a.display_order - b.display_order);
  product.product_variants = [...(product.product_variants ?? [])]
    .filter((variant) => variant.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);
  product.specifications = (product.specifications ?? {}) as Record<string, unknown>;
  product.measurements = (product.measurements ?? {}) as Record<string, unknown>;
  return product;
}

export async function getHomepageSlides(): Promise<HomepageSlide[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("homepage_slides")
    .select("id,image_url,alt,title,subtitle,href,placement,sort_order,is_active")
    .eq("is_active", true)
    .order("sort_order");
  return (data ?? []) as HomepageSlide[];
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return defaultSettings;
  const { data } = await supabase.from("store_settings").select("*").eq("id", true).maybeSingle();
  return data ? ({ ...defaultSettings, ...(data as Partial<StoreSettings>) } as StoreSettings) : defaultSettings;
}

export async function getActiveCategories(): Promise<StoreCategory[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("categories")
    .select("id,name,slug,description,image_url,sort_order")
    .eq("is_active", true)
    .order("sort_order");
  return (data ?? []) as StoreCategory[];
}

export async function getCategoryBySlug(slug: string): Promise<StoreCategory | null> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("categories")
    .select("id,name,slug,description,image_url,sort_order")
    .eq("is_active", true)
    .eq("slug", slug)
    .maybeSingle();
  return (data as StoreCategory | null) ?? null;
}

export async function getActiveProducts(): Promise<StoreProduct[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("products")
    .select(productSelect)
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  return ((data ?? []) as unknown as Record<string, unknown>[]).map(normaliseProduct);
}

export async function getProductBySlug(slug: string): Promise<StoreProduct | null> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("products")
    .select(productSelect)
    .eq("is_active", true)
    .eq("slug", slug)
    .maybeSingle();
  return data ? normaliseProduct(data as unknown as Record<string, unknown>) : null;
}

export type ShopQuery = {
  q?: string;
  category?: string;
  condition?: string;
  size?: string;
  min?: string;
  max?: string;
  sort?: string;
  page?: string;
};

export type ShopResult = {
  items: StoreProduct[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
  sizes: string[];
  category: StoreCategory | null;
  applied: ShopQuery;
};

const PAGE_SIZE = 12;

export async function getShopProducts(query: ShopQuery, lockedCategory?: string): Promise<ShopResult> {
  const [all, category] = await Promise.all([
    getActiveProducts(),
    lockedCategory ? getCategoryBySlug(lockedCategory) : Promise.resolve(null),
  ]);

  const q = (query.q ?? "").trim().toLowerCase();
  const categoryFilter = lockedCategory ?? query.category ?? "";
  const condition = query.condition ?? "";
  const min = query.min !== undefined && query.min !== "" ? Number(query.min) : null;
  const max = query.max !== undefined && query.max !== "" ? Number(query.max) : null;

  let filtered = all.filter((product) => {
    if (categoryFilter && product.category?.slug !== categoryFilter) return false;
    if (q && !`${product.name} ${product.description}`.toLowerCase().includes(q)) return false;
    if (condition && product.condition !== condition) return false;
    if (min !== null && Number.isFinite(min) && product.price < min) return false;
    if (max !== null && Number.isFinite(max) && product.price > max) return false;
    return true;
  });

  const sizes = Array.from(
    new Set(
      filtered.flatMap((product) =>
        product.product_variants.map((variant) => variant.size).filter((size): size is string => Boolean(size)),
      ),
    ),
  ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (query.size) {
    filtered = filtered.filter((product) => product.product_variants.some((variant) => variant.size === query.size));
  }

  const sort = query.sort ?? "newest";
  filtered.sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "popularity") return b.popularity_rank - a.popularity_rank || +new Date(b.created_at) - +new Date(a.created_at);
    return +new Date(b.created_at) - +new Date(a.created_at);
  });

  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.max(1, Math.min(pageCount, Number(query.page) || 1));
  const items = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return { items, total, page, pageCount, pageSize: PAGE_SIZE, sizes, category, applied: query };
}

async function getBestSellerIds(): Promise<string[]> {
  await connection();
  try {
    const admin = createSupabaseAdminClient();
    const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
    const { data } = await admin
      .from("order_items")
      .select("product_id,quantity,orders!inner(status,created_at)")
      .gte("orders.created_at", since)
      .neq("orders.status", "cancelled")
      .limit(5000);
    const totals = new Map<string, number>();
    for (const row of (data ?? []) as { product_id: string | null; quantity: number }[]) {
      if (!row.product_id) continue;
      totals.set(row.product_id, (totals.get(row.product_id) ?? 0) + row.quantity);
    }
    return [...totals.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  } catch {
    return [];
  }
}

export type HomeData = {
  settings: StoreSettings;
  categories: (StoreCategory & { count: number })[];
  productCount: number;
  featured: StoreProduct[];
  nextProduct: StoreProduct | null;
  products: StoreProduct[];
  newArrivals: StoreProduct[];
  bestSellers: StoreProduct[];
  iphones: StoreProduct[];
  shoes: StoreProduct[];
  clothing: StoreProduct[];
  slides: HomepageSlide[];
};

export async function getHomeData(): Promise<HomeData> {
  const [settings, categories, products, bestSellerIds, slides] = await Promise.all([
    getStoreSettings(),
    getActiveCategories(),
    getActiveProducts(),
    getBestSellerIds(),
    getHomepageSlides(),
  ]);

  const countFor = (slug: string) => products.filter((product) => product.category?.slug === slug).length;

  const bySortedArray = (ids: string[]) =>
    ids.map((id) => products.find((product) => product.id === id)).filter((product): product is StoreProduct => Boolean(product));

  const soldRanked = bySortedArray(bestSellerIds).slice(0, 8);
  const fallbackPopular = products.filter((product) => product.is_best_seller).sort((a, b) => b.popularity_rank - a.popularity_rank);
  const bestSellers = (soldRanked.length ? soldRanked : fallbackPopular).slice(0, 8);

  const shoes = products
    .filter((product) => product.category?.slug === "shoes")
    .sort((a, b) => Number(b.is_best_seller) - Number(a.is_best_seller));

  const clothing = products.filter((product) => product.category?.slug === "clothing");
  const featured = products.filter((product) => product.featured).slice(0, 2);
  const featuredIds = new Set(featured.map((product) => product.id));
  const nextProduct = products.find((product) => !featuredIds.has(product.id)) ?? products[0] ?? null;

  return {
    settings,
    categories: categories.map((category) => ({ ...category, count: countFor(category.slug) })),
    productCount: products.length,
    featured,
    nextProduct,
    products,
    newArrivals: products.filter((product) => product.is_new_arrival).slice(0, 8),
    bestSellers,
    iphones: products.filter((product) => product.category?.slug === "iphones" && product.featured).slice(0, 8),
    shoes: shoes.slice(0, 8),
    clothing: clothing.slice(0, 8),
    slides,
  };
}

export async function getRelatedProducts(categorySlug: string, excludeId: string, limit = 4) {
  const products = await getActiveProducts();
  return products.filter((product) => product.category?.slug === categorySlug && product.id !== excludeId && productStock(product) > 0).slice(0, limit);
}
