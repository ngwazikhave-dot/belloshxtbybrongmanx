import { notFound } from "next/navigation";

export const instant = false;
import { StoreFooter, StoreHeader } from "@/components/layout/store-chrome";
import { ProductCard } from "@/components/products/product-card";
import { categories, demoProducts } from "@/lib/catalogue";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const category = categories.find((item) => item.slug === slug); if (!category) notFound();
  const products = demoProducts.filter((item) => item.category === slug);
  return <><StoreHeader /><main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><p className="text-xs font-semibold tracking-[.18em] text-brass">CURATED FLOOR</p><h1 className="mt-2 font-display text-5xl">{category.name}.</h1><p className="mt-3 text-stone">{products.length ? "Carefully selected pieces, with condition notes up front." : "The floor is full of good finds. Check back shortly."}</p><div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div></main><StoreFooter /></>;
}
