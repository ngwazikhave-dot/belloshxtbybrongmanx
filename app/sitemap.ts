import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getActiveCategories, getActiveProducts } from "@/lib/storefront";

const base = process.env.NEXT_PUBLIC_SITE_URL || "https://belloshxtbybrongman.us.ci";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [categories, products] = await Promise.all([getActiveCategories(), getActiveProducts()]);
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/help`, changeFrequency: "yearly", priority: 0.3 },
    ...categories.map((category) => ({
      url: `${base}/category/${category.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((product) => ({
      url: `${base}/product/${product.slug}`,
      lastModified: new Date(product.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
