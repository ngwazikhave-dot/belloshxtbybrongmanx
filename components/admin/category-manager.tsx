"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { deleteCategory, saveCategory } from "@/lib/actions/admin-catalog";
import { uploadCatalogueImage } from "@/lib/actions/admin-products";
import { Checkbox, Input, Label, Panel, Textarea } from "@/components/ui/form";
import { SoapBubbleButton } from "@/components/soap-bubble";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

type Draft = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: string;
  is_active: boolean;
};

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160);
}

const empty: Draft = { name: "", slug: "", description: "", image_url: "", sort_order: "0", is_active: true };

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [draft, setDraft] = useState<Draft>(empty);
  const [editing, setEditing] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  const patch = (value: Partial<Draft>) => setDraft((current) => ({ ...current, ...value }));
  const reset = () => { setDraft(empty); setEditing(false); setSlugTouched(false); setError(""); };

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("folder", "categories");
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
      const result = await saveCategory({
        ...draft,
        description: draft.description || null,
        image_url: draft.image_url || null,
        sort_order: Number(draft.sort_order) || 0,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success("Category saved");
      reset();
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (category: Category) => {
    const result = await saveCategory({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      image_url: category.image_url,
      sort_order: category.sort_order,
      is_active: !category.is_active,
    });
    if (!result.ok) toast.error(result.error);
    else toast.success(category.is_active ? "Category hidden" : "Category active");
  };

  const remove = async (id: string) => {
    setBusy(true);
    try {
      const result = await deleteCategory(id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Category deleted");
      setDeleteId(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] lg:items-start">
      <div className="space-y-2">
        {categories.map((category) => (
          <div key={category.id} className="rounded-[16px] border border-sand bg-card p-3">
            <div className="flex items-center gap-3">
              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                {category.image_url ? <Image src={category.image_url} alt={category.name} fill sizes="48px" className="object-cover" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{category.name} <span className="text-xs text-stone">/{category.slug}</span></p>
                <p className="text-xs text-stone">Order {category.sort_order} · {category.is_active ? "Active" : "Hidden"}</p>
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => toggle(category)} className="min-h-11 rounded-lg border border-sand px-3 text-xs">{category.is_active ? "Hide" : "Show"}</button>
                <button
                  type="button"
                  aria-label={`Edit ${category.name}`}
                  onClick={() => {
                    setDraft({
                      id: category.id,
                      name: category.name,
                      slug: category.slug,
                      description: category.description ?? "",
                      image_url: category.image_url ?? "",
                      sort_order: String(category.sort_order),
                      is_active: category.is_active,
                    });
                    setEditing(true);
                    setSlugTouched(true);
                  }}
                  className="grid h-11 w-11 place-items-center rounded-lg border border-sand"
                >
                  <Pencil size={15} />
                </button>
                <button type="button" aria-label={`Delete ${category.name}`} onClick={() => setDeleteId(category.id)} className="grid h-11 w-11 place-items-center rounded-lg border border-sale text-sale">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            {deleteId === category.id ? (
              <div className="mt-3 rounded-lg border border-sale bg-sale/5 p-3 text-sm">
                <p>Delete this category? Categories with products cannot be deleted.</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => remove(category.id)} disabled={busy} className="min-h-10 rounded-lg bg-sale px-3 text-paper">Delete</button>
                  <button type="button" onClick={() => setDeleteId(null)} className="min-h-10 rounded-lg border border-sand px-3">Keep</button>
                </div>
              </div>
            ) : null}
          </div>
        ))}
        {!categories.length ? <p className="rounded-[16px] border border-dashed border-sand bg-card p-6 text-sm text-stone">No categories yet. Add the first floor.</p> : null}
      </div>

      <Panel title={editing ? "Edit category" : "New category"}>
        {editing ? (
          <button type="button" onClick={reset} className="mt-2 inline-flex items-center gap-1 text-xs underline underline-offset-4"><X size={12} /> Cancel edit</button>
        ) : null}
        <form onSubmit={submit} className="mt-3 grid gap-3">
          <div>
            <Label htmlFor="category-name">Name</Label>
            <Input id="category-name" value={draft.name} onChange={(event) => {
              const name = event.target.value;
              setDraft((current) => ({ ...current, name, slug: slugTouched ? current.slug : slugify(name) }));
            }} required />
          </div>
          <div>
            <Label htmlFor="category-slug">Slug</Label>
            <Input id="category-slug" value={draft.slug} onChange={(event) => { setSlugTouched(true); patch({ slug: slugify(event.target.value) }); }} required />
          </div>
          <div>
            <Label htmlFor="category-description">Description</Label>
            <Textarea id="category-description" rows={3} value={draft.description} onChange={(event) => patch({ description: event.target.value })} />
          </div>
          <div className="grid grid-cols-[1fr_1fr] gap-3">
            <div>
              <Label htmlFor="category-order">Sort order</Label>
              <Input id="category-order" type="number" min={0} value={draft.sort_order} onChange={(event) => patch({ sort_order: event.target.value })} />
            </div>
            <Checkbox label="Active" checked={draft.is_active} onChange={(value) => patch({ is_active: value })} />
          </div>
          <div>
            <Label>Image</Label>
            {draft.image_url ? (
              <div className="mt-2 flex items-center gap-3">
                <div className="relative h-20 w-16 overflow-hidden rounded-lg bg-sand">
                  <Image src={draft.image_url} alt="Category preview" fill sizes="64px" className="object-cover" />
                </div>
                <button type="button" onClick={() => patch({ image_url: "" })} className="text-xs text-sale underline underline-offset-4">Remove</button>
              </div>
            ) : null}
            <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-ink px-4 text-sm">
              <Upload size={15} /> {uploading ? "Uploading…" : draft.image_url ? "Replace image" : "Upload image"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading} onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
                event.target.value = "";
              }} />
            </label>
          </div>
          {error ? <p role="alert" className="rounded-lg bg-sale/10 p-2 text-sm text-sale">{error}</p> : null}
          <SoapBubbleButton type="submit" disabled={busy} className="px-4 text-sm font-medium">
            {busy ? "Saving…" : editing ? "Save category" : "Add category"}
          </SoapBubbleButton>
          {!editing ? <p className="text-xs text-stone"><Plus size={12} className="inline" /> New categories get a storefront page automatically.</p> : null}
        </form>
      </Panel>
    </div>
  );
}
