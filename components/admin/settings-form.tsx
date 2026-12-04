"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { saveSettings } from "@/lib/actions/admin-catalog";
import { uploadCatalogueImage } from "@/lib/actions/admin-products";
import { Checkbox, Input, Label, Panel, Select, Textarea } from "@/components/ui/form";
import type { StoreSettings } from "@/lib/catalog-types";
import { SoapBubbleButton } from "@/components/soap-bubble";

const homepageTextFields = [
  { key: "homepage_categories_eyebrow", label: "Categories eyebrow" },
  { key: "homepage_categories_title", label: "Categories title" },
  { key: "homepage_new_arrivals_eyebrow", label: "New arrivals eyebrow" },
  { key: "homepage_new_arrivals_title", label: "New arrivals title" },
  { key: "homepage_best_sellers_eyebrow", label: "Best sellers eyebrow" },
  { key: "homepage_best_sellers_title", label: "Best sellers title" },
  { key: "homepage_iphones_eyebrow", label: "iPhones eyebrow" },
  { key: "homepage_iphones_title", label: "iPhones title" },
  { key: "homepage_shoes_eyebrow", label: "Shoes eyebrow" },
  { key: "homepage_shoes_title", label: "Shoes title" },
  { key: "homepage_clothing_eyebrow", label: "Clothing eyebrow" },
  { key: "homepage_clothing_title", label: "Clothing title" },
] as const;

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const [form, setForm] = useState({
    store_name: settings.store_name,
    store_description: settings.store_description,
    tagline: settings.tagline,
    whatsapp_e164: settings.whatsapp_e164,
    logo_url: settings.logo_url ?? "",
    instagram_url: settings.instagram_url ?? "",
    facebook_url: settings.facebook_url ?? "",
    tiktok_url: settings.tiktok_url ?? "",
    currency_code: settings.currency_code,
    delivery_mode: settings.delivery_mode,
    flat_delivery_fee: settings.flat_delivery_fee === null ? "" : String(settings.flat_delivery_fee),
    banner_image_url: settings.banner_image_url ?? "",
    banner_eyebrow: settings.banner_eyebrow ?? "",
    banner_title: settings.banner_title ?? "",
    banner_cta_label: settings.banner_cta_label ?? "",
    banner_href: settings.banner_href ?? "",
    announcement_enabled: settings.announcement_enabled,
    announcement_text: settings.announcement_text,
    announcement_link_label: settings.announcement_link_label,
    announcement_href: settings.announcement_href ?? "",
    homepage_hero_eyebrow: settings.homepage_hero_eyebrow,
    homepage_hero_title: settings.homepage_hero_title,
    homepage_hero_cta_label: /^shop the edit$/i.test(settings.homepage_hero_cta_label.trim()) ? "Shop Fits" : settings.homepage_hero_cta_label,
    homepage_hero_cta_href: settings.homepage_hero_cta_href ?? "",
    homepage_categories_eyebrow: settings.homepage_categories_eyebrow,
    homepage_categories_title: settings.homepage_categories_title,
    homepage_new_arrivals_eyebrow: settings.homepage_new_arrivals_eyebrow,
    homepage_new_arrivals_title: settings.homepage_new_arrivals_title,
    homepage_best_sellers_eyebrow: settings.homepage_best_sellers_eyebrow,
    homepage_best_sellers_title: settings.homepage_best_sellers_title,
    homepage_iphones_eyebrow: settings.homepage_iphones_eyebrow,
    homepage_iphones_title: settings.homepage_iphones_title,
    homepage_shoes_eyebrow: settings.homepage_shoes_eyebrow,
    homepage_shoes_title: settings.homepage_shoes_title,
    homepage_clothing_eyebrow: settings.homepage_clothing_eyebrow,
    homepage_clothing_title: settings.homepage_clothing_title,
    show_new_arrivals: settings.show_new_arrivals,
    show_best_sellers: settings.show_best_sellers,
    show_iphones: settings.show_iphones,
    show_shoes: settings.show_shoes,
    show_clothing: settings.show_clothing,
  });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<"logo" | "banner" | null>(null);
  const [error, setError] = useState("");

  const patch = (value: Partial<typeof form>) => setForm((current) => ({ ...current, ...value }));

  const upload = async (file: File, kind: "logo" | "banner") => {
    setUploading(kind);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("folder", "branding");
      const result = await uploadCatalogueImage(formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      patch(kind === "logo" ? { logo_url: result.url } : { banner_image_url: result.url });
    } finally {
      setUploading(null);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await saveSettings({
        ...form,
        logo_url: form.logo_url || null,
        banner_image_url: form.banner_image_url || null,
        flat_delivery_fee: form.delivery_mode === "flat" ? Number(form.flat_delivery_fee) : null,
        banner_eyebrow: form.banner_eyebrow || null,
        banner_title: form.banner_title || null,
        banner_cta_label: form.banner_cta_label || null,
        banner_href: form.banner_href || null,
        announcement_href: form.announcement_href || null,
        homepage_hero_cta_href: form.homepage_hero_cta_href || null,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success("Settings saved");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 pb-16">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-4xl">Settings</h1>
        <SoapBubbleButton type="submit" disabled={busy} className="px-5 text-sm font-medium">{busy ? "Saving…" : "Save settings"}</SoapBubbleButton>
      </div>
      {error ? <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{error}</p> : null}

      <Panel title="Store">
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="store-name">Store name</Label>
            <Input id="store-name" value={form.store_name} onChange={(event) => patch({ store_name: event.target.value })} />
          </div>
          <div>
            <Label htmlFor="tagline">Tagline</Label>
            <Input id="tagline" value={form.tagline} onChange={(event) => patch({ tagline: event.target.value })} />
          </div>
          <div>
            <Label htmlFor="whatsapp">WhatsApp number</Label>
            <Input id="whatsapp" value={form.whatsapp_e164} onChange={(event) => patch({ whatsapp_e164: event.target.value })} placeholder="+265 99 478 1386" />
          </div>
          <div>
            <Label htmlFor="currency">Currency code (display stays MWK in v1)</Label>
            <Input id="currency" value={form.currency_code} onChange={(event) => patch({ currency_code: event.target.value })} />
          </div>
        </div>
        <div className="mt-3">
          <Label htmlFor="store-description">Short description</Label>
          <Textarea id="store-description" rows={3} value={form.store_description} onChange={(event) => patch({ store_description: event.target.value })} />
        </div>
        <div className="mt-4">
          <Label>Logo</Label>
          <div className="mt-2 flex items-center gap-3">
            <div className="relative h-14 w-28 rounded-lg bg-sand">
              {form.logo_url ? <Image src={form.logo_url} alt="Store logo" fill sizes="112px" className="object-contain p-1" /> : null}
            </div>
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-ink px-4 text-sm">
              <Upload size={15} /> {uploading === "logo" ? "Uploading…" : "Upload logo"}
              <input type="file" accept="image/png,image/webp" className="sr-only" disabled={uploading !== null} onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file, "logo");
                event.target.value = "";
              }} />
            </label>
            {form.logo_url ? <button type="button" onClick={() => patch({ logo_url: "" })} className="text-xs text-sale underline underline-offset-4">Remove</button> : null}
          </div>
        </div>
      </Panel>

      <Panel title="Delivery">
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="delivery-mode">Mode</Label>
            <Select id="delivery-mode" value={form.delivery_mode} onChange={(event) => patch({ delivery_mode: event.target.value as StoreSettings["delivery_mode"] })}>
              <option value="quote">Quote after order</option>
              <option value="flat">Flat fee</option>
              <option value="free">Free</option>
            </Select>
          </div>
          {form.delivery_mode === "flat" ? (
            <div>
              <Label htmlFor="delivery-fee">Flat fee (MWK)</Label>
              <Input id="delivery-fee" type="number" min={0} step={1} value={form.flat_delivery_fee} onChange={(event) => patch({ flat_delivery_fee: event.target.value })} />
            </div>
          ) : null}
        </div>
      </Panel>

      <Panel title="Promo banner">
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="banner-eyebrow">Eyebrow</Label>
            <Input id="banner-eyebrow" value={form.banner_eyebrow} onChange={(event) => patch({ banner_eyebrow: event.target.value })} />
          </div>
          <div>
            <Label htmlFor="banner-title">Title</Label>
            <Input id="banner-title" value={form.banner_title} onChange={(event) => patch({ banner_title: event.target.value })} />
          </div>
          <div>
            <Label htmlFor="banner-cta">Button label</Label>
            <Input id="banner-cta" value={form.banner_cta_label} onChange={(event) => patch({ banner_cta_label: event.target.value })} />
          </div>
          <div>
            <Label htmlFor="banner-href">Button link (internal path or https)</Label>
            <Input id="banner-href" value={form.banner_href} onChange={(event) => patch({ banner_href: event.target.value })} placeholder="/category/iphones" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="relative h-20 w-32 overflow-hidden rounded-lg bg-sand">
            {form.banner_image_url ? <Image src={form.banner_image_url} alt="Promo banner" fill sizes="128px" className="object-cover" /> : null}
          </div>
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-ink px-4 text-sm">
            <Upload size={15} /> {uploading === "banner" ? "Uploading…" : "Upload banner image"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading !== null} onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file, "banner");
              event.target.value = "";
            }} />
          </label>
          {form.banner_image_url ? <button type="button" onClick={() => patch({ banner_image_url: "" })} className="text-xs text-sale underline underline-offset-4">Remove</button> : null}
        </div>
        <p className="mt-2 text-xs text-stone">The banner is omitted from the homepage when there is no image and title.</p>
      </Panel>

      <Panel title="Announcement strip">
        <div className="mt-2">
          <Checkbox label="Show announcement bar" checked={form.announcement_enabled} onChange={(value) => patch({ announcement_enabled: value })} />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="announcement-text">Announcement text</Label>
            <Input id="announcement-text" value={form.announcement_text} onChange={(event) => patch({ announcement_text: event.target.value })} maxLength={160} />
          </div>
          <div>
            <Label htmlFor="announcement-link-label">Link label</Label>
            <Input id="announcement-link-label" value={form.announcement_link_label} onChange={(event) => patch({ announcement_link_label: event.target.value })} maxLength={40} />
          </div>
          <div>
            <Label htmlFor="announcement-href">Link (internal path or https)</Label>
            <Input id="announcement-href" value={form.announcement_href} onChange={(event) => patch({ announcement_href: event.target.value })} placeholder="/shop" />
          </div>
        </div>
      </Panel>

      <Panel title="Hero campaign copy">
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="homepage-hero-eyebrow">Eyebrow</Label>
            <Input id="homepage-hero-eyebrow" value={form.homepage_hero_eyebrow} onChange={(event) => patch({ homepage_hero_eyebrow: event.target.value })} maxLength={80} />
          </div>
          <div>
            <Label htmlFor="homepage-hero-title">Fallback headline</Label>
            <Input id="homepage-hero-title" value={form.homepage_hero_title} onChange={(event) => patch({ homepage_hero_title: event.target.value })} maxLength={160} />
          </div>
          <div>
            <Label htmlFor="homepage-hero-cta">Button label</Label>
            <Input id="homepage-hero-cta" value={form.homepage_hero_cta_label} onChange={(event) => patch({ homepage_hero_cta_label: event.target.value })} maxLength={60} />
          </div>
          <div>
            <Label htmlFor="homepage-hero-href">Button link (internal path or https)</Label>
            <Input id="homepage-hero-href" value={form.homepage_hero_cta_href} onChange={(event) => patch({ homepage_hero_cta_href: event.target.value })} placeholder="/shop" />
          </div>
        </div>
        <p className="mt-2 text-xs text-stone">A slide title in Homepage campaigns takes precedence over the fallback headline. Slide title, subtitle and link remain editable there.</p>
      </Panel>

      <Panel title="Homepage section copy">
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {homepageTextFields.map((field) => (
            <div key={field.key}>
              <Label htmlFor={field.key}>{field.label}</Label>
              <Input id={field.key} value={form[field.key]} onChange={(event) => patch({ [field.key]: event.target.value } as Partial<typeof form>)} maxLength={field.key.endsWith("eyebrow") ? 80 : 160} />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Social">
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="instagram">Instagram URL</Label>
            <Input id="instagram" type="url" value={form.instagram_url} onChange={(event) => patch({ instagram_url: event.target.value })} placeholder="https://" />
          </div>
          <div>
            <Label htmlFor="facebook">Facebook URL</Label>
            <Input id="facebook" type="url" value={form.facebook_url} onChange={(event) => patch({ facebook_url: event.target.value })} placeholder="https://" />
          </div>
          <div>
            <Label htmlFor="tiktok">TikTok URL</Label>
            <Input id="tiktok" type="url" value={form.tiktok_url} onChange={(event) => patch({ tiktok_url: event.target.value })} placeholder="https://" />
          </div>
        </div>
      </Panel>

      <Panel title="Homepage bands">
        <div className="mt-2 grid gap-1 sm:grid-cols-2">
          <Checkbox label="New arrivals" checked={form.show_new_arrivals} onChange={(value) => patch({ show_new_arrivals: value })} />
          <Checkbox label="Best sellers" checked={form.show_best_sellers} onChange={(value) => patch({ show_best_sellers: value })} />
          <Checkbox label="Featured iPhones" checked={form.show_iphones} onChange={(value) => patch({ show_iphones: value })} />
          <Checkbox label="Shoes" checked={form.show_shoes} onChange={(value) => patch({ show_shoes: value })} />
          <Checkbox label="Clothing" checked={form.show_clothing} onChange={(value) => patch({ show_clothing: value })} />
        </div>
        <p className="mt-2 text-xs text-stone">Bands with no products are hidden even when enabled.</p>
      </Panel>

      <div className="flex justify-end">
        <SoapBubbleButton type="submit" disabled={busy} className="px-5 text-sm font-medium">{busy ? "Saving…" : "Save settings"}</SoapBubbleButton>
      </div>
    </form>
  );
}
