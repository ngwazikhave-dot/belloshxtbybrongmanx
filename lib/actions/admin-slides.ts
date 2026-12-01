"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { homepageSlideInputSchema, resourceIdSchema } from "@/lib/validations/catalogue";

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin/homepage");
}

export async function saveHomepageSlide(payload: unknown) {
  await requireAdminAction();
  const parsed = homepageSlideInputSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the slide fields." };
  }
  const input = parsed.data;
  const row = {
    image_url: input.image_url,
    alt: input.alt,
    title: input.title ?? "",
    subtitle: input.subtitle ?? "",
    href: input.href || null,
    placement: input.placement ?? "hero",
    sort_order: input.sort_order ?? 0,
    is_active: input.is_active ?? true,
  };
  const client = createSupabaseAdminClient();
  const { data, error } = input.id
    ? await client.from("homepage_slides").update(row).eq("id", input.id).select("id").single()
    : await client.from("homepage_slides").insert(row).select("id").single();
  if (error) return { ok: false as const, error: "Could not save the slide." };
  refresh();
  return { ok: true as const, id: data.id };
}

export async function deleteHomepageSlide(slideId: string) {
  await requireAdminAction();
  if (!resourceIdSchema.safeParse(slideId).success) return { ok: false as const, error: "Slide not found." };
  const client = createSupabaseAdminClient();
  const { data: slide } = await client.from("homepage_slides").select("image_url").eq("id", slideId).maybeSingle();
  if (!slide) return { ok: false as const, error: "Slide not found." };
  const { error } = await client.from("homepage_slides").delete().eq("id", slideId);
  if (error) return { ok: false as const, error: "Could not delete the slide." };
  const marker = "/storage/v1/object/public/catalogue/";
  const index = slide.image_url.indexOf(marker);
  if (index >= 0) {
    await client.storage.from("catalogue").remove([slide.image_url.slice(index + marker.length)]);
  }
  refresh();
  return { ok: true as const };
}
