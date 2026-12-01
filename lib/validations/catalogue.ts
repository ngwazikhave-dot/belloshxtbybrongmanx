import { z } from "zod";
import { cancelReasonValues, conditionLabels, conditionValues } from "@/lib/conditions";

export { cancelReasonValues, conditionLabels, conditionValues } from "@/lib/conditions";

export const slugSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens.")
  .max(160);

const nullableUrl = z.string().trim().url("Enter a valid URL.").max(2048).nullable().optional();

const categoryFields = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Name is required.").max(160),
  slug: slugSchema,
  description: z.string().trim().max(2000).nullable().optional(),
  image_url: nullableUrl,
  sort_order: z.coerce.number().int().min(0).max(100000).optional(),
  is_active: z.boolean().optional(),
});

export const categoryInputSchema = categoryFields;
export const categoryUpdateSchema = categoryFields.partial().refine(
  (input) => Object.keys(input).length > 0,
  "Provide at least one field to update.",
);

const jsonObject = z.record(z.string(), z.unknown());

export const variantInputSchema = z.object({
  id: z.string().uuid().optional(),
  size: z.string().trim().max(40).nullable().optional(),
  colour: z.string().trim().max(60).nullable().optional(),
  stock_quantity: z.coerce.number().int().min(0),
  price_override: z.coerce.number().int().min(0).nullable().optional(),
  image_url: nullableUrl,
  is_active: z.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).optional(),
});

export const imageInputSchema = z.object({
  id: z.string().uuid().optional(),
  image_url: z.string().trim().url("Image URL is required."),
  alt: z.string().trim().min(1, "Alt text is required.").max(300),
  display_order: z.coerce.number().int().min(0).optional(),
});

const productFields = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Name is required.").max(240),
  slug: slugSchema,
  description: z.string().trim().max(10000).optional(),
  category_id: z.string().uuid("Category must be a valid ID."),
  price: z.coerce.number().int().min(0),
  original_price: z.coerce.number().int().min(0).nullable().optional(),
  condition: z.enum(conditionValues),
  verified_authentic: z.boolean().optional(),
  specifications: jsonObject.optional(),
  measurements: jsonObject.optional(),
  stock_quantity: z.coerce.number().int().min(0).optional(),
  popularity_rank: z.coerce.number().int().min(0).optional(),
  featured: z.boolean().optional(),
  is_new_arrival: z.boolean().optional(),
  is_best_seller: z.boolean().optional(),
  is_active: z.boolean().optional(),
  variants: z.array(variantInputSchema).max(60).optional(),
  images: z.array(imageInputSchema).max(8).optional(),
});

export const productInputSchema = productFields.refine(
  (input) => input.original_price === undefined || input.original_price === null || input.original_price >= input.price,
  { message: "Original price must be greater than or equal to price.", path: ["original_price"] },
);

export const productUpdateSchema = productFields.partial().refine(
  (input) => Object.keys(input).length > 0,
  "Provide at least one field to update.",
);

export const resourceIdSchema = z.string().uuid("Resource ID must be a valid UUID.");

export const homepageSlideInputSchema = z.object({
  id: z.string().uuid().optional(),
  image_url: z.string().trim().url("Upload an image first."),
  alt: z.string().trim().min(1, "Alt text is required.").max(300),
  title: z.string().trim().max(160).optional(),
  subtitle: z.string().trim().max(240).optional(),
  href: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine((value) => !value || value.startsWith("/"), "Use an internal link beginning with /."),
  placement: z.enum(["hero", "closing"]).optional(),
  sort_order: z.coerce.number().int().min(0).optional(),
  is_active: z.boolean().optional(),
});

export const orderStatusValues = [
  "pending_confirmation",
  "confirmed",
  "processing",
  "dispatched",
  "delivered",
  "completed",
  "cancelled",
] as const;

export const orderTransitionSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum(orderStatusValues),
  cancelReason: z.enum(cancelReasonValues).nullable().optional(),
  note: z.string().trim().max(1000).nullable().optional(),
});
