"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { productInputSchema } from "@/lib/validations/catalogue";

const MIME_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function uploadCatalogueImage(formData: FormData) {
  await requireAdminAction();
  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "products").replace(/[^a-z0-9-]/gi, "").slice(0, 60) || "products";
  if (!(file instanceof File)) return { ok: false as const, error: "Choose an image to upload." };
  const extension = MIME_EXT[file.type];
  if (!extension) return { ok: false as const, error: "Use a JPEG, PNG, or WebP image." };
  if (file.size > 5 * 1024 * 1024) return { ok: false as const, error: "Images must be 5MB or smaller." };

  try {
    const client = createSupabaseAdminClient();
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const { error } = await client.storage.from("catalogue").upload(path, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw error;
    const { data } = client.storage.from("catalogue").getPublicUrl(path);
    const replaceUrl = String(formData.get("replaceUrl") ?? "");
    const marker = "/storage/v1/object/public/catalogue/";
    const markerIndex = replaceUrl.indexOf(marker);
    if (markerIndex >= 0) {
      await client.storage.from("catalogue").remove([replaceUrl.slice(markerIndex + marker.length)]);
    }
    return { ok: true as const, url: data.publicUrl };
  } catch {
    return { ok: false as const, error: "Upload failed. Try a smaller image." };
  }
}

async function uniqueSlug(base: string, ignoreId?: string) {
  const client = createSupabaseAdminClient();
  let candidate = base;
  for (let suffix = 2; suffix < 200; suffix += 1) {
    const { data } = await client.from("products").select("id").eq("slug", candidate).maybeSingle();
    if (!data || data.id === ignoreId) return candidate;
    candidate = `${base}-${suffix}`;
  }
  throw new Error("Could not create a unique slug.");
}

export async function saveProduct(payload: unknown) {
  await requireAdminAction();
  const parsed = productInputSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the product fields." };
  }
  const input = parsed.data;
  const client = createSupabaseAdminClient();

  const { data: category } = await client.from("categories").select("id,slug").eq("id", input.category_id).maybeSingle();
  if (!category) return { ok: false as const, error: "Choose an existing category." };

  const variants = input.variants ?? [];
  const needsVariant = ["clothing", "shoes", "gym-wear", "shirts", "pants", "shorts", "head-gear"];
  if (needsVariant.includes(category.slug) && variants.length === 0) {
    return { ok: false as const, error: "This category needs at least one size or colour variant." };
  }
  if (variants.length) {
    for (const variant of variants) {
      if (!variant.size && !variant.colour) return { ok: false as const, error: "Every variant needs a size or colour." };
    }
    const identities = new Set(variants.map((variant) => `${variant.size ?? ""}|${variant.colour ?? ""}`));
    if (identities.size !== variants.length) return { ok: false as const, error: "Two variants repeat the same size and colour." };
  }

  const slug = await uniqueSlug(input.slug, (input as { id?: string }).id);
  const { data: productId, error } = await client.rpc("admin_save_product", {
    p_id: (input as { id?: string }).id ?? null,
    p_payload: {
      name: input.name,
      slug,
      description: input.description ?? "",
      category_id: input.category_id,
      price: input.price,
      original_price: input.original_price ?? null,
      condition: input.condition,
      verified_authentic: input.verified_authentic ?? false,
      specifications: input.specifications ?? {},
      measurements: input.measurements ?? {},
      stock_quantity: input.stock_quantity ?? 0,
      popularity_rank: input.popularity_rank ?? 0,
      featured: input.featured ?? false,
      is_new_arrival: input.is_new_arrival ?? false,
      is_best_seller: input.is_best_seller ?? false,
      is_active: input.is_active ?? true,
      variants: variants.map((variant, index) => ({
        id: variant.id ?? null,
        size: variant.size ?? null,
        colour: variant.colour ?? null,
        stock_quantity: variant.stock_quantity,
        price_override: variant.price_override ?? null,
        image_url: variant.image_url ?? null,
        is_active: variant.is_active ?? true,
        sort_order: variant.sort_order ?? index,
      })),
      images: (input.images ?? []).map((image, index) => ({
        id: image.id ?? null,
        image_url: image.image_url,
        alt: image.alt,
        display_order: image.display_order ?? index,
      })),
    },
  });

  if (error) return { ok: false as const, error: error.message.replace(/^.*?:\s*/, "") || "Could not save the product." };
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { ok: true as const, id: productId as string };
}

export async function deleteProduct(productId: string) {
  await requireAdminAction();
  const client = createSupabaseAdminClient();
  const { data: product } = await client.from("products").select("id").eq("id", productId).maybeSingle();
  if (!product) return { ok: false as const, error: "Product not found." };

  const { count } = await client.from("order_items").select("id", { count: "exact", head: true }).eq("product_id", productId);
  if ((count ?? 0) > 0) {
    const { error } = await client.from("products").update({ is_active: false }).eq("id", productId);
    if (error) return { ok: false as const, error: "Could not deactivate the product." };
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    return { ok: true as const, message: "This product appears on past orders, so it was deactivated instead of deleted." };
  }

  const { error } = await client.from("products").delete().eq("id", productId);
  if (error) return { ok: false as const, error: "Could not delete the product." };
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath("/");
  return { ok: true as const, message: "Product deleted." };
}
