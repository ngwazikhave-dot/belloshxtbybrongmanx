import { CategoryManager } from "@/components/admin/category-manager";
import { adminListCategories } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

export default async function AdminCategoriesPage() {
  await requireAdminPage();
  const categories = await adminListCategories();
  return (
    <div>
      <p className="text-xs font-semibold tracking-[.18em] text-brass">FLOORS</p>
      <h1 className="mt-2 font-display text-4xl">Categories</h1>
      <p className="mt-2 max-w-xl text-sm text-stone">Inactive categories disappear from the nav and their page returns 404. Existing products keep their history.</p>
      <div className="mt-5"><CategoryManager categories={categories} /></div>
    </div>
  );
}
