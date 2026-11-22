import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));
export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(1),
  alternativePhone: optionalText(30),
  email: z.string().trim().email().optional().or(z.literal("")),
  deliveryAddress: z.string().trim().min(8).max(240).refine((value) => !/<[^>]*>/u.test(value), "Enter a delivery address without HTML."),
  city: z.enum(["Lilongwe", "Blantyre", "Mzuzu", "Zomba", "Other"]),
  otherCity: optionalText(80),
  deliveryInstructions: optionalText(400),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  customerMapUrl: z.string().url().optional().or(z.literal("")),
  idempotencyKey: z.string().uuid(),
  lines: z.array(z.object({ productId: z.string().uuid(), variantId: z.string().uuid().nullable(), quantity: z.number().int().positive() })).min(1),
}).superRefine((value, ctx) => {
  if (value.city === "Other" && !value.otherCity?.trim()) ctx.addIssue({ code: "custom", path: ["otherCity"], message: "Enter your city or area." });
  if (value.customerMapUrl) {
    try {
      const host = new URL(value.customerMapUrl).hostname;
      if (!["google.com", "maps.google.com", "maps.app.goo.gl", "goo.gl", "www.openstreetmap.org"].includes(host)) throw new Error();
    } catch { ctx.addIssue({ code: "custom", path: ["customerMapUrl"], message: "Enter a supported HTTPS maps link." }); }
  }
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
