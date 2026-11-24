import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { adminListCategories } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

export default async function NewProductPage() {
  await requireAdminPage();
  const categories = await adminListCategories();
  if (!categories.length) {
    return (
      <div className="rounded-[16px] border border-dashed border-sand bg-card p-8">
        <h1 className="font-display text-3xl">Add a category first.</h1>
        <p className="mt-2 text-sm text-stone">Products need a category before they can be saved.</p>
        <Link href="/admin/categories" className="mt-4 inline-block rounded-xl bg-ink px-4 py-3 text-sm text-paper">Manage categories</Link>
      </div>
    );
  }
  return <ProductForm categories={categories.map((category) => ({ id: category.id, name: category.name, slug: category.slug }))} />;
}
