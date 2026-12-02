import { productStock, type StoreProduct } from "@/lib/catalog-types";

export type ProductRecommendation = {
  product: StoreProduct;
  reason: string;
};

export function selectProductRecommendations(
  products: StoreProduct[],
  excludedIds: Iterable<string>,
  limit = 6,
): ProductRecommendation[] {
  const excluded = new Set(excludedIds);
  const recommendations: ProductRecommendation[] = [];
  const seen = new Set<string>();

  for (const product of products) {
    if (recommendations.length >= limit) break;
    if (excluded.has(product.id) || seen.has(product.id) || productStock(product) <= 0 || !product.category) continue;

    seen.add(product.id);
    recommendations.push({
      product,
      reason: `More from ${product.category.name}`,
    });
  }

  return recommendations;
}

export function selectRelatedProducts(product: StoreProduct, products: StoreProduct[], limit = 3): StoreProduct[] {
  if (!product.category) return [];
  return products
    .filter((item) => item.id !== product.id && item.category?.id === product.category?.id && productStock(item) > 0)
    .slice(0, limit);
}
