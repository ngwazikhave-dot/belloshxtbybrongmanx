"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { MoreHorizontal, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { deleteHomepageSlide, saveHomepageSlide } from "@/lib/actions/admin-slides";
import { uploadCatalogueImage } from "@/lib/actions/admin-products";
import { Checkbox, FieldError, Input, Label, Panel, Select } from "@/components/ui/form";
import { SoapBubbleButton, SoapBubbleMenu } from "@/components/soap-bubble";

type Slide = {
  id: string;
  image_url: string;
  alt: string;
  title: string;
  subtitle: string;
  href: string | null;
  placement: "hero" | "closing";
  sort_order: number;
  is_active: boolean;
};

type Draft = {
  id?: string;
  image_url: string;
  alt: string;
  title: string;
  subtitle: string;
  href: string;
  placement: "hero" | "closing";
  sort_order: string;
  is_active: boolean;
};

const empty: Draft = { image_url: "", alt: "", title: "", subtitle: "", href: "", placement: "hero", sort_order: "0", is_active: true };

export function HomepageManager({ slides }: { slides: Slide[] }) {
  const [draft, setDraft] = useState<Draft>(empty);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const patch = (value: Partial<Draft>) => setDraft((current) => ({ ...current, ...value }));
  const reset = () => { setDraft(empty); setEditing(false); setError(""); };

  const edit = (slide: Slide) => {
    setDraft({
      id: slide.id,
      image_url: slide.image_url,
      alt: slide.alt,
      title: slide.title,
      subtitle: slide.subtitle,
      href: slide.href ?? "",
      placement: slide.placement,
      sort_order: String(slide.sort_order),
      is_active: slide.is_active,
    });
    setEditing(true);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("folder", "branding/slides");
      if (draft.image_url) formData.set("replaceUrl", draft.image_url);
      const result = await uploadCatalogueImage(formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      patch({ image_url: result.url });
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await saveHomepageSlide({
        id: draft.id,
        image_url: draft.image_url,
        alt: draft.alt,
        title: draft.title,
        subtitle: draft.subtitle,
        href: draft.href || undefined,
        placement: draft.placement,
        sort_order: Number(draft.sort_order) || 0,
        is_active: draft.is_active,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(draft.id ? "Slide updated" : "Slide added");
      reset();
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setBusy(true);
    try {
      const result = await deleteHomepageSlide(id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Slide deleted");
      setDeleteId(null);
      if (draft.id === id) reset();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {editing ? (
        <Panel title={draft.id ? "Edit slide" : "New slide"}>
          <form onSubmit={submit} className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-stone">JPEG, PNG, or WebP. Maximum 5MB. Stored under branding/slides/.</p>
              <button type="button" onClick={reset} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-sand" aria-label="Cancel slide edit">
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="slide-alt">Alt text</Label>
                <Input id="slide-alt" value={draft.alt} onChange={(event) => patch({ alt: event.target.value })} maxLength={300} required />
              </div>
              <div>
                <Label htmlFor="slide-href">Internal link</Label>
                <Input id="slide-href" value={draft.href} onChange={(event) => patch({ href: event.target.value })} placeholder="/shop" />
              </div>
              <div>
                <Label htmlFor="slide-title">Title</Label>
                <Input id="slide-title" value={draft.title} onChange={(event) => patch({ title: event.target.value })} maxLength={160} />
              </div>
              <div>
                <Label htmlFor="slide-subtitle">Subtitle</Label>
                <Input id="slide-subtitle" value={draft.subtitle} onChange={(event) => patch({ subtitle: event.target.value })} maxLength={240} />
              </div>
              <div>
                <Label htmlFor="slide-order">Order</Label>
                <Input id="slide-order" type="number" min={0} value={draft.sort_order} onChange={(event) => patch({ sort_order: event.target.value })} />
              </div>
              <div>
                <Label htmlFor="slide-placement">Placement</Label>
                <Select id="slide-placement" value={draft.placement} onChange={(event) => patch({ placement: event.target.value as Draft["placement"] })}>
                  <option value="hero">Hero</option>
                  <option value="closing">Closing campaign</option>
                </Select>
              </div>
              <div className="flex items-end pb-2">
                <Checkbox label="Active" checked={draft.is_active} onChange={(value) => patch({ is_active: value })} />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-ink px-4 text-sm font-medium">
                <Upload size={16} />
                {uploading ? "Uploading..." : draft.image_url ? "Replace image" : "Upload image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void upload(file);
                  }}
                />
              </label>
              {draft.image_url ? (
                <span className="relative block h-16 w-24 overflow-hidden rounded-lg border border-sand">
                  <Image src={draft.image_url} alt="" fill sizes="96px" className="object-cover" />
                </span>
              ) : null}
            </div>

            <FieldError>{error}</FieldError>
            <SoapBubbleButton type="submit" disabled={busy || uploading || !draft.image_url} className="px-5 text-sm font-semibold">
              {busy ? "Saving..." : "Save slide"}
            </SoapBubbleButton>
          </form>
        </Panel>
      ) : (
        <button type="button" onClick={() => setEditing(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-paper">
          <Plus size={16} /> Add slide
        </button>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {slides.map((slide) => (
          <div key={slide.id} className="overflow-hidden rounded-[18px] border border-sand bg-card">
            <div className="relative aspect-[16/10] bg-sand">
              <Image src={slide.image_url} alt={slide.alt} fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover" />
            </div>
            <div className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl">{slide.title || "Untitled slide"}</p>
                  <p className="text-sm text-stone">{slide.subtitle || slide.alt}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${slide.is_active ? "bg-ink text-paper" : "bg-sand text-stone"}`}>
                  {slide.is_active ? "Active" : "Hidden"}
                </span>
              </div>
              <p className="text-xs text-stone">{slide.placement === "closing" ? "Closing campaign" : "Hero campaign"} · Order {slide.sort_order}{slide.href ? ` · ${slide.href}` : ""}</p>
              <div className="flex gap-2 pt-1">
                <SoapBubbleMenu
                  round
                  align="start"
                  triggerLabel={`Actions for ${slide.title || "this slide"}`}
                  label={<MoreHorizontal size={16} />}
                  items={[
                    { label: "Edit", icon: <Pencil size={13} />, onSelect: () => edit(slide) },
                    { label: "Delete", icon: <Trash2 size={13} />, onSelect: () => setDeleteId(slide.id) },
                  ]}
                />
                {deleteId === slide.id ? (
                  <span className="flex gap-2">
                    <button type="button" disabled={busy} onClick={() => void remove(slide.id)} className="min-h-10 rounded-full bg-sale px-3 text-xs font-semibold text-paper">Delete</button>
                    <button type="button" onClick={() => setDeleteId(null)} className="min-h-10 rounded-full border border-sand px-3 text-xs">Cancel</button>
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ))}
      </div>

      {!slides.length && !editing ? (
        <div className="rounded-[18px] border border-dashed border-sand bg-card p-8 text-center">
          <p className="font-display text-2xl">No slides yet.</p>
          <p className="mt-2 text-sm text-stone">Add hero slides for the homepage carousel, or assign an active slide to the closing campaign. The hero uses the store’s fallback image until a slide is added.</p>
        </div>
      ) : null}
    </div>
  );
}
