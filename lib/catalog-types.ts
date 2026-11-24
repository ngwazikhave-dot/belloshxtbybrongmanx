import { conditionLabels, type Condition } from "@/lib/conditions";

export type StoreVariant = {
  id: string;
  size: string | null;
  colour: string | null;
  stock_quantity: number;
  price_override: number | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
};

export type StoreImage = {
  id: string;
  image_url: string;
  alt: string;
  display_order: number;
};

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  original_price: number | null;
  condition: Condition;
  verified_authentic: boolean;
  specifications: Record<string, unknown>;
  measurements: Record<string, unknown>;
  stock_quantity: number;
  popularity_rank: number;
  featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  created_at: string;
  category: { id: string; name: string; slug: string } | null;
  product_images: StoreImage[];
  product_variants: StoreVariant[];
};

export type StoreCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
};

export type HomepageSlide = {
  id: string;
  image_url: string;
  alt: string;
  title: string;
  subtitle: string;
  href: string | null;
  sort_order: number;
  is_active: boolean;
};

export type StoreSettings = {
  store_name: string;
  store_description: string;
  tagline: string;
  whatsapp_e164: string;
  logo_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  currency_code: string;
  delivery_mode: "quote" | "flat" | "free";
  flat_delivery_fee: number | null;
  banner_image_url: string | null;
  banner_eyebrow: string | null;
  banner_title: string | null;
  banner_cta_label: string | null;
  banner_href: string | null;
  show_new_arrivals: boolean;
  show_best_sellers: boolean;
  show_iphones: boolean;
  show_shoes: boolean;
  show_clothing: boolean;
};

export const defaultSettings: StoreSettings = {
  store_name: "BELLO$HXT by Brongman",
  store_description: "Carefully selected first-grade thrift fashion, premium footwear and pre-owned iPhones.",
  tagline: "First Grade. Best Finds. Better Prices.",
  whatsapp_e164: "+265994781386",
  logo_url: null,
  instagram_url: null,
  facebook_url: null,
  tiktok_url: null,
  currency_code: "MWK",
  delivery_mode: "quote",
  flat_delivery_fee: null,
  banner_image_url: null,
  banner_eyebrow: null,
  banner_title: null,
  banner_cta_label: null,
  banner_href: null,
  show_new_arrivals: true,
  show_best_sellers: true,
  show_iphones: true,
  show_shoes: true,
  show_clothing: true,
};

export function productStock(product: StoreProduct) {
  if (product.product_variants.length) {
    return product.product_variants.reduce((total, variant) => total + variant.stock_quantity, 0);
  }
  return product.stock_quantity;
}

export function productPrimaryImage(product: StoreProduct) {
  return product.product_images[0] ?? null;
}

export function productConditionLabel(product: StoreProduct) {
  return conditionLabels[product.condition] ?? product.condition;
}

export function variantLabel(variant: StoreVariant | null | undefined) {
  if (!variant) return "";
  return [variant.size && `Size ${variant.size}`, variant.colour].filter(Boolean).join(" · ");
}

export function productUnitPrice(product: StoreProduct, variant: StoreVariant | null | undefined) {
  if (!variant) return product.price;
  return variant.price_override ?? product.price;
}

export function productVariantStock(product: StoreProduct, variant: StoreVariant | null | undefined) {
  if (!variant) return product.product_variants.length ? 0 : product.stock_quantity;
  return variant.stock_quantity;
}
