"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { SoapBubbleButton } from "@/components/soap-bubble";
import { placeOrder } from "@/lib/actions/place-order";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout";
import { formatMWK } from "@/lib/money";
import type { StoreSettings } from "@/lib/catalog-types";

const CITIES = ["Lilongwe", "Blantyre", "Mzuzu", "Zomba", "Other"] as const;

function newKey() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (character) =>
    (Number(character) ^ (Math.random() * 16 >> (Number(character) / 4))).toString(16),
  );
}

export function CheckoutForm({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const { items, lines, subtotal, ready, clearCart } = useCart();
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [locating, setLocating] = useState(false);

  const defaults = useMemo<CheckoutInput>(
    () => ({
      fullName: "",
      phone: "",
      alternativePhone: "",
      email: "",
      deliveryAddress: "",
      city: "Lilongwe",
      otherCity: "",
      deliveryInstructions: "",
      customerMapUrl: "",
      idempotencyKey: "00000000-0000-4000-8000-000000000000",
      lines: [],
    }),
    [],
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutInput>({ resolver: zodResolver(checkoutSchema), defaultValues: defaults });

  useEffect(() => {
    let key = sessionStorage.getItem("bello.checkout.key");
    if (!key) {
      key = newKey();
      sessionStorage.setItem("bello.checkout.key", key);
    }
    setIdempotencyKey(key);
    setValue("idempotencyKey", key);
  }, [setValue]);

  useEffect(() => {
    setValue("lines", lines);
  }, [lines, setValue]);

  const city = watch("city");
  const deliveryFee = settings.delivery_mode === "flat" ? settings.flat_delivery_fee ?? 0 : settings.delivery_mode === "free" ? 0 : null;
  const total = subtotal + (deliveryFee ?? 0);

  const useLocation = () => {
    setLocationMessage("");
    if (!("geolocation" in navigator)) {
      setLocationMessage("Location skipped — add a landmark in the address, or paste a maps link.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = Number(position.coords.latitude.toFixed(6));
        const longitude = Number(position.coords.longitude.toFixed(6));
        setCoords({ latitude, longitude });
        setLocationMessage("Location added. You can still adjust the delivery address.");
        setLocating(false);
      },
      () => {
        setLocationMessage("Location skipped — add a landmark in the address, or paste a maps link.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  const onSubmit = handleSubmit(async (values) => {
    if (submitting) return;
    if (!lines.length) {
      setServerError("Your bag is empty.");
      return;
    }
    setSubmitting(true);
    setServerError("");
    try {
      const result = await placeOrder({
        ...values,
        latitude: coords?.latitude,
        longitude: coords?.longitude,
        idempotencyKey: idempotencyKey || values.idempotencyKey,
        lines,
      });
      if (!result.ok) {
        setServerError(result.error);
        return;
      }
      sessionStorage.removeItem("bello.checkout.key");
      clearCart();
      toast.success(`Order ${result.orderNumber} is saved`);
      router.push(`/order/${result.orderNumber}?send=1`);
    } catch {
      setServerError("We couldn’t save that. Nothing was sent. Try again.");
    } finally {
      setSubmitting(false);
    }
  });

  if (!ready) {
    return <div className="mt-8 h-80 animate-pulse rounded-[20px] border border-sand bg-card" aria-label="Loading checkout" />;
  }

  if (!items.length) {
    return (
      <div className="mt-8 rounded-[20px] border border-dashed border-sand p-10 text-center">
        <p className="font-display text-3xl">Your bag is empty.</p>
        <p className="mt-2 text-stone">Add a find before checkout.</p>
        <Link href="/shop" className="mt-5 inline-block rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper">Shop the edit</Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
      <form onSubmit={onSubmit} noValidate className="grid gap-5">
        <label className="text-sm font-medium">
          Full name
          <input {...register("fullName")} autoComplete="name" className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-card px-3" aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "fullName-error" : undefined} />
          {errors.fullName ? <span id="fullName-error" className="mt-1 block text-xs text-sale">{errors.fullName.message}</span> : null}
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Phone
            <input {...register("phone")} inputMode="tel" autoComplete="tel" placeholder="0991234567" className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-card px-3" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : "phone-hint"} />
            <span id="phone-hint" className="mt-1 block text-xs text-stone">Malawi mobile, e.g. 0991234567 or +265 99 123 4567.</span>
            {errors.phone ? <span id="phone-error" className="mt-1 block text-xs text-sale">{errors.phone.message}</span> : null}
          </label>
          <label className="text-sm font-medium">
            Alternative phone <span className="text-stone">(optional)</span>
            <input {...register("alternativePhone")} inputMode="tel" className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-card px-3" />
          </label>
        </div>

        <label className="text-sm font-medium">
          Email <span className="text-stone">(optional)</span>
          <input {...register("email")} type="email" autoComplete="email" className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-card px-3" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
          {errors.email ? <span id="email-error" className="mt-1 block text-xs text-sale">{errors.email.message}</span> : null}
        </label>

        <label className="text-sm font-medium">
          Delivery address
          <textarea {...register("deliveryAddress")} rows={3} autoComplete="street-address" placeholder="Street, area, nearby landmarks" className="mt-2 w-full rounded-xl border border-sand bg-card p-3" aria-invalid={Boolean(errors.deliveryAddress)} aria-describedby={errors.deliveryAddress ? "address-error" : undefined} />
          {errors.deliveryAddress ? <span id="address-error" className="mt-1 block text-xs text-sale">{errors.deliveryAddress.message}</span> : null}
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            City / area
            <select {...register("city")} className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-card px-3">
              {CITIES.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          {city === "Other" ? (
            <label className="text-sm font-medium">
              City or area
              <input {...register("otherCity")} className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-card px-3" aria-invalid={Boolean(errors.otherCity)} aria-describedby={errors.otherCity ? "otherCity-error" : undefined} />
              {errors.otherCity ? <span id="otherCity-error" className="mt-1 block text-xs text-sale">{errors.otherCity.message}</span> : null}
            </label>
          ) : null}
        </div>

        <div className="rounded-[20px] border border-sand bg-card p-4">
          <p className="text-sm text-stone">Used only so we can find you for delivery. You can skip this.</p>
          <button type="button" onClick={useLocation} disabled={locating} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink px-4 text-sm disabled:opacity-50">
            <MapPin size={16} /> {locating ? "Finding you…" : "Use my current location"}
          </button>
          {locationMessage ? <p role="status" className="mt-2 text-xs text-stone">{locationMessage}</p> : null}
          {coords ? (
            <div className="mt-3 overflow-hidden rounded-xl border border-sand">
              <iframe
                title="Delivery location preview"
                className="h-48 w-full"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.longitude - 0.01}%2C${coords.latitude - 0.01}%2C${coords.longitude + 0.01}%2C${coords.latitude + 0.01}&layer=mapnik&marker=${coords.latitude}%2C${coords.longitude}`}
                loading="lazy"
              />
              <a href={`https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`} target="_blank" rel="noreferrer" className="block px-3 py-2 text-xs underline underline-offset-4">
                Open the pin in Google Maps
              </a>
            </div>
          ) : null}
        </div>

        <label className="text-sm font-medium">
          Maps link <span className="text-stone">(optional)</span>
          <input {...register("customerMapUrl")} type="url" placeholder="https://maps.app.goo.gl/…" className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-card px-3" aria-invalid={Boolean(errors.customerMapUrl)} aria-describedby={errors.customerMapUrl ? "map-error" : undefined} />
          {errors.customerMapUrl ? <span id="map-error" className="mt-1 block text-xs text-sale">{errors.customerMapUrl.message}</span> : null}
        </label>

        <label className="text-sm font-medium">
          Delivery instructions <span className="text-stone">(optional)</span>
          <textarea {...register("deliveryInstructions")} rows={3} maxLength={400} className="mt-2 w-full rounded-xl border border-sand bg-card p-3" />
        </label>

        {serverError ? <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{serverError}</p> : null}

        <SoapBubbleButton type="submit" disabled={submitting} className="min-h-12 px-5 text-sm font-semibold">
          {submitting ? "Saving order…" : "Place order on WhatsApp"}
        </SoapBubbleButton>
        <p className="text-xs text-stone">Your order is saved before WhatsApp opens. Opening WhatsApp does not mark it paid.</p>
      </form>

      <aside className="rounded-[20px] bg-sand p-5">
        <h2 className="font-display text-2xl">Your order</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {items.map((item) => (
            <li key={`${item.productId}:${item.variantId ?? "none"}`} className="flex justify-between gap-3">
              <span>{item.name}{item.variantLabel ? ` — ${item.variantLabel}` : ""}<br /><span className="text-stone">{item.quantity} × {formatMWK(item.unitPrice)}</span></span>
              <strong className="shrink-0 tabular-nums">{formatMWK(item.unitPrice * item.quantity)}</strong>
            </li>
          ))}
        </ul>
        <div className="mt-5 space-y-2 border-t border-ink/15 pt-4 text-sm">
          <p className="flex justify-between"><span>Subtotal</span><strong className="tabular-nums">{formatMWK(subtotal)}</strong></p>
          <p className="flex justify-between text-stone"><span>Delivery</span><span>{deliveryFee === null ? "To be confirmed" : formatMWK(deliveryFee)}</span></p>
          <p className="flex justify-between text-base"><strong>Total</strong><strong className="tabular-nums">{formatMWK(total)}</strong></p>
        </div>
      </aside>
    </div>
  );
}
