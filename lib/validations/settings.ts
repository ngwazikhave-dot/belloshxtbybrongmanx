import { z } from "zod";

const optionalUrl = z.string().trim().url("Enter a valid URL.").startsWith("https://", "Use an https link.").nullable().optional().or(z.literal(""));

export const settingsInputSchema = z.object({
  store_name: z.string().trim().min(1).max(160),
  store_description: z.string().trim().max(600),
  tagline: z.string().trim().min(1).max(200),
  whatsapp_e164: z.string().trim().min(1, "Enter the WhatsApp number."),
  logo_url: z.string().trim().url().nullable().optional(),
  instagram_url: optionalUrl,
  facebook_url: optionalUrl,
  tiktok_url: optionalUrl,
  currency_code: z.string().trim().min(1).max(8),
  delivery_mode: z.enum(["quote", "flat", "free"]),
  flat_delivery_fee: z.coerce.number().int().min(0).nullable().optional(),
  banner_image_url: z.string().trim().url().nullable().optional(),
  banner_eyebrow: z.string().trim().max(80).nullable().optional(),
  banner_title: z.string().trim().max(160).nullable().optional(),
  banner_cta_label: z.string().trim().max(60).nullable().optional(),
  banner_href: z.string().trim().max(500).nullable().optional(),
  announcement_enabled: z.boolean().optional(),
  announcement_text: z.string().trim().max(160).optional(),
  announcement_link_label: z.string().trim().max(40).optional(),
  announcement_href: z.string().trim().max(500).nullable().optional(),
  homepage_hero_eyebrow: z.string().trim().max(80).optional(),
  homepage_hero_title: z.string().trim().max(160).optional(),
  homepage_hero_cta_label: z.string().trim().max(60).optional(),
  homepage_hero_cta_href: z.string().trim().max(500).nullable().optional(),
  homepage_categories_eyebrow: z.string().trim().max(80).optional(),
  homepage_categories_title: z.string().trim().max(160).optional(),
  homepage_new_arrivals_eyebrow: z.string().trim().max(80).optional(),
  homepage_new_arrivals_title: z.string().trim().max(160).optional(),
  homepage_best_sellers_eyebrow: z.string().trim().max(80).optional(),
  homepage_best_sellers_title: z.string().trim().max(160).optional(),
  homepage_iphones_eyebrow: z.string().trim().max(80).optional(),
  homepage_iphones_title: z.string().trim().max(160).optional(),
  homepage_shoes_eyebrow: z.string().trim().max(80).optional(),
  homepage_shoes_title: z.string().trim().max(160).optional(),
  homepage_clothing_eyebrow: z.string().trim().max(80).optional(),
  homepage_clothing_title: z.string().trim().max(160).optional(),
  show_new_arrivals: z.boolean().optional(),
  show_best_sellers: z.boolean().optional(),
  show_iphones: z.boolean().optional(),
  show_shoes: z.boolean().optional(),
  show_clothing: z.boolean().optional(),
}).superRefine((value, ctx) => {
  if (value.delivery_mode === "flat" && (value.flat_delivery_fee === undefined || value.flat_delivery_fee === null)) {
    ctx.addIssue({ code: "custom", path: ["flat_delivery_fee"], message: "Enter the flat delivery fee." });
  }
  if (value.banner_href && !value.banner_href.startsWith("/") && !value.banner_href.startsWith("https://")) {
    ctx.addIssue({ code: "custom", path: ["banner_href"], message: "Use an internal path or an https link." });
  }
  for (const field of ["announcement_href", "homepage_hero_cta_href"] as const) {
    const href = value[field];
    if (href && !href.startsWith("/") && !href.startsWith("https://")) {
      ctx.addIssue({ code: "custom", path: [field], message: "Use an internal path or an https link." });
    }
  }
});

export type SettingsInput = z.infer<typeof settingsInputSchema>;
