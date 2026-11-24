import { z } from "zod";

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(""));

const noHtml = (value: string) => !/<[^>]*>/u.test(value);

export const checkoutSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(80).refine(noHtml, "Enter a name without HTML."),
    phone: z.string().trim().min(1, "Enter a Malawi mobile number."),
    alternativePhone: optionalText(30),
    email: z.string().trim().email("Enter a valid email address.").optional().or(z.literal("")),
    deliveryAddress: z
      .string()
      .trim()
      .min(8, "Enter a delivery address.")
      .max(240)
      .refine(noHtml, "Enter a delivery address without HTML."),
    city: z.enum(["Lilongwe", "Blantyre", "Mzuzu", "Zomba", "Other"]),
    otherCity: optionalText(80),
    deliveryInstructions: optionalText(400),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    customerMapUrl: z.string().url("Enter a supported maps link.").optional().or(z.literal("")),
    idempotencyKey: z.string().uuid(),
    lines: z
      .array(
        z.object({
          productId: z.string().uuid(),
          variantId: z.string().uuid().nullable(),
          quantity: z.number().int().positive(),
        }),
      )
      .min(1, "Your bag is empty."),
  })
  .superRefine((value, ctx) => {
    if (value.city === "Other" && !value.otherCity?.trim()) {
      ctx.addIssue({ code: "custom", path: ["otherCity"], message: "Enter your city or area." });
    }
    if (value.customerMapUrl) {
      try {
        const url = new URL(value.customerMapUrl);
        const host = url.hostname.toLowerCase();
        if (url.protocol !== "https:" || !["google.com", "maps.google.com", "maps.app.goo.gl", "goo.gl", "www.openstreetmap.org"].includes(host)) {
          throw new Error("unsupported");
        }
      } catch {
        ctx.addIssue({ code: "custom", path: ["customerMapUrl"], message: "Enter a supported HTTPS maps link." });
      }
    }
    if ((value.latitude === undefined) !== (value.longitude === undefined)) {
      ctx.addIssue({ code: "custom", path: ["latitude"], message: "Location is incomplete. Try again or skip it." });
    }
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;
