"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { categoryInputSchema, slugSchema } from "@/lib/validations/catalogue";
import { normalizeMalawiPhone } from "@/lib/phone";
import { settingsInputSchema } from "@/lib/validations/settings";

export async function saveCategory(payload: unknown) {
  await requireAdminAction();
  const parsed = categoryInputSchema.safeParse(payload);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the category fields." };
  const client = createSupabaseAdminClient();
  const input = parsed.data;
  const id = (input as { id?: string }).id;
  const row = {
    name: input.name,
    slug: input.slug,
    description: input.description ?? null,
    image_url: input.image_url || null,
    sort_order: input.sort_order ?? 0,
    is_active: input.is_active ?? true,
  };
  const { data, error } = id
    ? await client.from("categories").update(row).eq("id", id).select("id").single()
    : await client.from("categories").insert(row).select("id").single();
  if (error) {
    if (error.code === "23505") return { ok: false as const, error: "That slug is already used by another category." };
    return { ok: false as const, error: "Could not save the category." };
  }
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  return { ok: true as const, id: data.id };
}

export async function deleteCategory(categoryId: string) {
  await requireAdminAction();
  const client = createSupabaseAdminClient();
  const { count } = await client.from("products").select("id", { count: "exact", head: true }).eq("category_id", categoryId);
  if ((count ?? 0) > 0) {
    return { ok: false as const, error: `This category still has ${count} product${count === 1 ? "" : "s"}. Reassign them or deactivate the category first.` };
  }
  const { error } = await client.from("categories").delete().eq("id", categoryId);
  if (error) return { ok: false as const, error: "Could not delete the category." };
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  return { ok: true as const };
}

export async function saveSettings(payload: unknown) {
  await requireAdminAction();
  const parsed = settingsInputSchema.safeParse(payload);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the settings fields." };
  const input = parsed.data;

  let phone: ReturnType<typeof normalizeMalawiPhone>;
  try {
    phone = normalizeMalawiPhone(input.whatsapp_e164);
  } catch {
    return { ok: false as const, error: "Enter a Malawi mobile number for WhatsApp." };
  }

  const client = createSupabaseAdminClient();
  const { error } = await client
    .from("store_settings")
    .update({
      store_name: input.store_name,
      store_description: input.store_description,
      tagline: input.tagline,
      whatsapp_e164: phone.e164,
      logo_url: input.logo_url || null,
      instagram_url: input.instagram_url || null,
      facebook_url: input.facebook_url || null,
      tiktok_url: input.tiktok_url || null,
      currency_code: input.currency_code,
      delivery_mode: input.delivery_mode,
      flat_delivery_fee: input.delivery_mode === "flat" ? input.flat_delivery_fee ?? 0 : null,
      banner_image_url: input.banner_image_url || null,
      banner_eyebrow: input.banner_eyebrow || null,
      banner_title: input.banner_title || null,
      banner_cta_label: input.banner_cta_label || null,
      banner_href: input.banner_href || null,
      announcement_enabled: input.announcement_enabled ?? true,
      announcement_text: input.announcement_text ?? "First Grade. Best Finds. Better Prices.",
      announcement_link_label: input.announcement_link_label ?? "Read more",
      announcement_href: input.announcement_href || null,
      homepage_hero_eyebrow: input.homepage_hero_eyebrow ?? "BELLO$HXT BY BRONGMAN · LILONGWE",
      homepage_hero_title: input.homepage_hero_title ?? "The pieces worth finding.",
      homepage_hero_cta_label: input.homepage_hero_cta_label ?? "Shop the edit",
      homepage_hero_cta_href: input.homepage_hero_cta_href || "/shop",
      homepage_categories_eyebrow: input.homepage_categories_eyebrow ?? "THE EDIT",
      homepage_categories_title: input.homepage_categories_title ?? "Shop by category.",
      homepage_new_arrivals_eyebrow: input.homepage_new_arrivals_eyebrow ?? "NEW FINDS",
      homepage_new_arrivals_title: input.homepage_new_arrivals_title ?? "Just landed.",
      homepage_best_sellers_eyebrow: input.homepage_best_sellers_eyebrow ?? "BELLO$HXT PICKS",
      homepage_best_sellers_title: input.homepage_best_sellers_title ?? "Worth finding.",
      homepage_iphones_eyebrow: input.homepage_iphones_eyebrow ?? "TECH EDIT",
      homepage_iphones_title: input.homepage_iphones_title ?? "Phones worth owning.",
      homepage_shoes_eyebrow: input.homepage_shoes_eyebrow ?? "STEP OUT",
      homepage_shoes_title: input.homepage_shoes_title ?? "Good shoes, better finds.",
      homepage_clothing_eyebrow: input.homepage_clothing_eyebrow ?? "WARDROBE",
      homepage_clothing_title: input.homepage_clothing_title ?? "The rotation.",
      show_new_arrivals: input.show_new_arrivals ?? true,
      show_best_sellers: input.show_best_sellers ?? true,
      show_iphones: input.show_iphones ?? true,
      show_shoes: input.show_shoes ?? true,
      show_clothing: input.show_clothing ?? true,
    })
    .eq("id", true);

  if (error) return { ok: false as const, error: "Could not save settings." };
  revalidatePath("/");
  revalidatePath("/admin/settings");
  return { ok: true as const };
}

export async function validateSlug(slug: string) {
  return slugSchema.safeParse(slug).success;
}
