import { StoreFooter, StoreHeader } from "@/components/layout/store-chrome";
import { StoreProductCard } from "@/components/products/store-product-card";
import { getActiveProducts } from "@/lib/storefront";

export const instant = false;

export default async function ShopPage() {
  const products = await getActiveProducts();
  return <><StoreHeader /><main id="products" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><p className="text-xs font-semibold tracking-[.18em] text-brass">THE FULL FLOOR</p><h1 className="mt-2 font-display text-5xl">Shop all finds.</h1><p className="mt-4 max-w-xl text-stone">Every available find is listed with its price, condition and current stock.</p>{products.length ? <><p className="mt-8 text-sm text-stone">{products.length} carefully selected finds</p><div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">{products.map((product) => <StoreProductCard key={product.id} product={product} />)}</div></> : <section className="mt-8 rounded-[20px] border border-sand bg-card p-8"><h2 className="font-display text-3xl">The floor is being reset.</h2><p className="mt-3 text-stone">New finds will appear here as soon as the shop adds them.</p></section>}</main><StoreFooter /></>;
}
