import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductFilters, Pagination } from "@/components/products/filters";
import { EmptyProducts, ProductGrid } from "@/components/products/store-product-card";
import { getCategoryBySlug, getShopProducts, type ShopQuery } from "@/lib/storefront";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Params = Promise<{ slug: string }>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  return { title: category.name, description: category.description ?? `Shop ${category.name} at BELLO$HXT by Brongman.` };
}

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const query: ShopQuery = {
    q: first(raw.q),
    condition: first(raw.condition),
    size: first(raw.size),
    min: first(raw.min),
    max: first(raw.max),
    sort: first(raw.sort),
    page: first(raw.page),
  };
  const result = await getShopProducts(query, slug);
  if (!result.category) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[.18em] text-brass">CURATED FLOOR</p>
      <h1 className="mt-2 font-display text-5xl">{result.category.name}.</h1>
      <p className="mt-3 max-w-xl text-stone">{result.category.description || "Carefully selected pieces, with condition notes up front."}</p>

      <Suspense fallback={<div className="mt-6 h-16 rounded-[20px] border border-sand bg-card" />}>
        <ProductFilters sizes={result.sizes} lockedCategory={slug} resultCount={result.total} />
      </Suspense>

      <div className="mt-8">
        {result.items.length ? (
          <>
            <ProductGrid products={result.items} />
            <Suspense fallback={null}>
              <Pagination page={result.page} pageCount={result.pageCount} total={result.total} />
            </Suspense>
          </>
        ) : (
          <EmptyProducts
            title="Nothing on this floor yet."
            message="No finds match these filters. Clear them, or the floor is full of good finds — check back shortly."
          />
        )}
      </div>
    </div>
  );
}
