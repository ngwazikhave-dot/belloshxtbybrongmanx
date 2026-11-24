import Image from "next/image";
import Link from "next/link";
import { adminListCategories, adminListProducts } from "@/lib/admin-data";
import { formatMWK } from "@/lib/money";
import { requireAdminPage } from "@/lib/auth";
import { SoapBubbleButton, SoapBubbleSearch } from "@/components/soap-bubble";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminPage();
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q : "";
  const category = typeof raw.category === "string" ? raw.category : "";
  const active = typeof raw.active === "string" ? raw.active : "";
  const [products, categories] = await Promise.all([adminListProducts({ q, category, active }), adminListCategories()]);

  const stockFor = (product: (typeof products)[number]) => {
    const variants = product.product_variants.filter((variant) => variant.is_active);
    return variants.length ? variants.reduce((total, variant) => total + variant.stock_quantity, 0) : product.stock_quantity;
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[.18em] text-brass">CATALOGUE</p>
          <h1 className="mt-2 font-display text-4xl">Products</h1>
        </div>
        <Link href="/admin/products/new" className="min-h-11 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-paper">New product</Link>
      </div>

      <form className="mt-5 grid gap-2 rounded-[16px] border border-sand bg-card p-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <SoapBubbleSearch name="q" defaultValue={q} placeholder="Search by name" aria-label="Search products" />
        <select name="category" defaultValue={category} className="min-h-11 rounded-xl border border-sand bg-paper px-3 text-sm" aria-label="Filter category">
          <option value="">All categories</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select name="active" defaultValue={active} className="min-h-11 rounded-xl border border-sand bg-paper px-3 text-sm" aria-label="Filter visibility">
          <option value="">All visibility</option>
          <option value="active">Active</option>
          <option value="hidden">Hidden</option>
        </select>
        <SoapBubbleButton type="submit" className="px-4 text-sm">Filter</SoapBubbleButton>
      </form>

      {products.length ? (
        <>
          <div className="mt-4 space-y-2 md:hidden">
            {products.map((product) => {
              const image = product.product_images[0];
              const stock = stockFor(product);
              return (
                <Link key={product.id} href={`/admin/products/${product.id}`} className="flex gap-3 rounded-[16px] border border-sand bg-card p-3">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-sand">
                    {image ? <Image src={image.image_url} alt={image.alt} fill sizes="64px" className="object-cover" /> : null}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-medium">{product.name}</p>
                    <p className="text-xs text-stone">{product.category?.name ?? "No category"} · {formatMWK(product.price)}</p>
                    <p className="mt-1 text-xs text-stone">{stock} in stock · {product.is_active ? "Active" : "Hidden"}</p>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-4 hidden overflow-hidden rounded-[16px] border border-sand bg-card md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sand text-xs text-stone">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Flags</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const image = product.product_images[0];
                  const stock = stockFor(product);
                  const flags = [product.featured && "Featured", product.is_new_arrival && "New", product.is_best_seller && "Best"].filter(Boolean);
                  return (
                    <tr key={product.id} className="border-b border-sand last:border-b-0">
                      <td className="px-4 py-3">
                        <Link href={`/admin/products/${product.id}`} className="flex items-center gap-3">
                          <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-sand">
                            {image ? <Image src={image.image_url} alt={image.alt} fill sizes="40px" className="object-cover" /> : null}
                          </span>
                          <span className="font-medium">{product.name}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-stone">{product.category?.name ?? "—"}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMWK(product.price)}</td>
                      <td className="px-4 py-3 tabular-nums">{stock}</td>
                      <td className="px-4 py-3 text-xs text-stone">{flags.length ? flags.join(", ") : "—"}</td>
                      <td className="px-4 py-3">{product.is_active ? "Active" : "Hidden"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="mt-4 rounded-[16px] border border-dashed border-sand bg-card p-8 text-sm text-stone">
          No products match these filters. Add the first find with “New product”.
        </p>
      )}
    </div>
  );
}
