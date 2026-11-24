import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { adminGetProduct, adminListCategories } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const [product, categories] = await Promise.all([adminGetProduct(id), adminListCategories()]);
  if (!product) notFound();
  return <ProductForm categories={categories.map((category) => ({ id: category.id, name: category.name, slug: category.slug }))} product={product} />;
}
