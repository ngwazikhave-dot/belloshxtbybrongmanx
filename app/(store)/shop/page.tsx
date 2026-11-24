import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductFilters, Pagination } from "@/components/products/filters";
import { EmptyProducts, ProductGrid } from "@/components/products/store-product-card";
import { getActiveCategories, getShopProducts, type ShopQuery } from "@/lib/storefront";

export const metadata: Metadata = {
  title: "Shop all finds",
  description: "Browse every available find with price, condition, size and current stock.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const query: ShopQuery = {
    q: first(raw.q),
    category: first(raw.category),
    condition: first(raw.condition),
    size: first(raw.size),
    min: first(raw.min),
    max: first(raw.max),
    sort: first(raw.sort),
    page: first(raw.page),
  };
  const [result, categories] = await Promise.all([getShopProducts(query), getActiveCategories()]);
  const hasFilters = Boolean(query.q || query.category || query.condition || query.size || query.min || query.max);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <a href="#products" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to products
      </a>
      <p className="text-xs font-semibold tracking-[.18em] text-brass">THE FULL FLOOR</p>
      <h1 className="mt-2 font-display text-5xl">Shop all finds.</h1>
      <p className="mt-4 max-w-xl text-stone">Every available find is listed with its price, condition and current stock.</p>

      <Suspense fallback={<div className="mt-6 h-16 rounded-[20px] border border-sand bg-card" />}>
        <ProductFilters sizes={result.sizes} categories={categories} resultCount={result.total} />
      </Suspense>

      <div id="products" className="mt-8">
        {result.items.length ? (
          <>
            <ProductGrid products={result.items} />
            <Suspense fallback={null}>
              <Pagination page={result.page} pageCount={result.pageCount} total={result.total} />
            </Suspense>
          </>
        ) : (
          <EmptyProducts
            title={hasFilters ? "Nothing matches that edit." : "The floor is being reset."}
            message={
              hasFilters
                ? `No finds match ${[
                    query.q ? `“${query.q}”` : null,
                    query.category ? `category ${query.category}` : null,
                    query.condition ? `condition ${query.condition.replaceAll("_", " ")}` : null,
                    query.size ? `size ${query.size}` : null,
                  ]
                    .filter(Boolean)
                    .join(", ")}. Clear the filters to see the full floor.`
                : "New finds will appear here as soon as the shop adds them."
            }
          />
        )}
      </div>
    </div>
  );
}
