"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, ArrowDown, GripVertical, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Checkbox, FieldError, Input, Label, Panel, Select, Textarea } from "@/components/ui/form";
import { deleteProduct, saveProduct, uploadCatalogueImage } from "@/lib/actions/admin-products";
import type { AdminProductRow } from "@/lib/admin-data";
import { conditionLabels, conditionValues } from "@/lib/conditions";
import { SoapBubbleButton } from "@/components/soap-bubble";

type Category = { id: string; name: string; slug: string };
type VariantDraft = {
  key: string;
  id?: string;
  size: string;
  colour: string;
  stock_quantity: string;
  price_override: string;
  image_url: string;
  is_active: boolean;
};
type ImageDraft = { key: string; id?: string; image_url: string; alt: string };
type KeyValue = { key: string; value: string };

const iphoneKeys = ["model", "storage", "colour", "battery_health", "network_status", "physical_condition", "included_accessories", "disclosed_defects"];
const measurementKeys = ["chest", "length", "shoulder", "inseam", "waist"];

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}

function kvFrom(object: Record<string, unknown>): KeyValue[] {
  return Object.entries(object).map(([key, value]) => ({ key, value: value === null || value === undefined ? "" : String(value) }));
}

function kvTo(rows: KeyValue[]) {
  return Object.fromEntries(rows.filter((row) => row.key.trim()).map((row) => [row.key.trim(), row.value]));
}

export function ProductForm({ categories, product }: { categories: Category[]; product?: AdminProductRow }) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [categoryId, setCategoryId] = useState(product?.category_id ?? categories[0]?.id ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [originalPrice, setOriginalPrice] = useState(product?.original_price ? String(product.original_price) : "");
  const [condition, setCondition] = useState(product?.condition ?? "very_good");
  const [verifiedAuthentic, setVerifiedAuthentic] = useState(product?.verified_authentic ?? false);
  const [stock, setStock] = useState(product ? String(product.stock_quantity) : "0");
  const [popularity, setPopularity] = useState(product ? String(product.popularity_rank) : "0");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [isNew, setIsNew] = useState(product?.is_new_arrival ?? false);
  const [bestSeller, setBestSeller] = useState(product?.is_best_seller ?? false);
  const [active, setActive] = useState(product?.is_active ?? true);

  const [variants, setVariants] = useState<VariantDraft[]>(
    product?.product_variants.map((variant) => ({
      key: variant.id,
      id: variant.id,
      size: variant.size ?? "",
      colour: variant.colour ?? "",
      stock_quantity: String(variant.stock_quantity),
      price_override: variant.price_override === null ? "" : String(variant.price_override),
      image_url: variant.image_url ?? "",
      is_active: variant.is_active,
    })) ?? [],
  );
  const [images, setImages] = useState<ImageDraft[]>(
    product?.product_images.map((image) => ({ key: image.id, id: image.id, image_url: image.image_url, alt: image.alt })) ?? [],
  );
  const [specifications, setSpecifications] = useState<KeyValue[]>(kvFrom(product?.specifications ?? {}));
  const [measurements, setMeasurements] = useState<KeyValue[]>(kvFrom(product?.measurements ?? {}));

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dragIndex = useRef<number | null>(null);

  const categorySlug = useMemo(() => categories.find((category) => category.id === categoryId)?.slug, [categories, categoryId]);
  const requiresVariant = categorySlug
    ? ["clothing", "shoes", "gym-wear", "shirts", "pants", "shorts", "head-gear"].includes(categorySlug)
    : false;

  const onName = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const addVariant = () => {
    setVariants((current) => [
      ...current,
      { key: `new-${crypto.randomUUID()}`, size: "", colour: "", stock_quantity: "1", price_override: "", image_url: "", is_active: true },
    ]);
  };

  const patchVariant = (key: string, patch: Partial<VariantDraft>) => {
    setVariants((current) => current.map((variant) => (variant.key === key ? { ...variant, ...patch } : variant)));
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("folder", `products/${product?.id ?? "new"}`);
      const result = await uploadCatalogueImage(formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setImages((current) => [...current, { key: crypto.randomUUID(), image_url: result.url, alt: name || "Product image" }]);
    } finally {
      setUploading(false);
    }
  };

  const moveImage = (from: number, to: number) => {
    setImages((current) => {
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!name.trim() || !slug.trim() || !categoryId) {
      setError("Name, slug, and category are required.");
      return;
    }
    if (requiresVariant && variants.length === 0) {
      setError("Clothing and shoes need at least one size or colour variant.");
      return;
    }
    if (images.some((image) => !image.alt.trim())) {
      setError("Every image needs alt text.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      id: product?.id,
      name,
      slug,
      description,
      category_id: categoryId,
      price: Number(price),
      original_price: originalPrice ? Number(originalPrice) : null,
      condition,
      verified_authentic: verifiedAuthentic,
      specifications: kvTo(specifications),
      measurements: kvTo(measurements),
      stock_quantity: Number(stock) || 0,
      popularity_rank: Number(popularity) || 0,
      featured,
      is_new_arrival: isNew,
      is_best_seller: bestSeller,
      is_active: active,
      variants: variants.map((variant, index) => ({
        id: variant.id,
        size: variant.size || null,
        colour: variant.colour || null,
        stock_quantity: Number(variant.stock_quantity) || 0,
        price_override: variant.price_override ? Number(variant.price_override) : null,
        image_url: variant.image_url || null,
        is_active: variant.is_active,
        sort_order: index,
      })),
      images: images.map((image, index) => ({
        id: image.id,
        image_url: image.image_url,
        alt: image.alt,
        display_order: index,
      })),
    };
    try {
      const result = await saveProduct(payload);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success("Product saved");
      if (!product) router.replace(`/admin/products/${result.id}`);
      else router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!product) return;
    setSaving(true);
    try {
      const result = await deleteProduct(product.id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(result.message);
      router.push("/admin/products");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm underline underline-offset-4"><ArrowLeft size={14} /> Products</Link>
          <h1 className="mt-2 font-display text-3xl">{product ? "Edit product" : "New product"}</h1>
        </div>
        <div className="flex gap-2">
          {product ? <button type="button" onClick={() => setConfirmDelete(true)} className="min-h-11 rounded-xl border border-sale px-4 text-sm text-sale">Delete</button> : null}
          <SoapBubbleButton type="submit" disabled={saving} className="px-5 text-sm font-medium">
            {saving ? "Saving…" : "Save product"}
          </SoapBubbleButton>
        </div>
      </div>

      {confirmDelete ? (
        <div className="rounded-xl border border-sale bg-sale/5 p-4 text-sm">
          <p>Delete this product? Products with past orders are deactivated instead.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={remove} className="min-h-11 rounded-xl bg-sale px-4 text-paper">Yes, delete</button>
            <button type="button" onClick={() => setConfirmDelete(false)} className="min-h-11 rounded-xl border border-sand px-4">Keep it</button>
          </div>
        </div>
      ) : null}

      {error ? <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{error}</p> : null}

      <Panel title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(event) => onName(event.target.value)} required />
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" value={slug} onChange={(event) => { setSlug(slugify(event.target.value)); setSlugTouched(true); }} required />
          </div>
          <div>
            <Label htmlFor="category">Category</Label>
            <Select id="category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="condition">Condition</Label>
            <Select id="condition" value={condition} onChange={(event) => setCondition(event.target.value)}>
              {conditionValues.map((value) => <option key={value} value={value}>{conditionLabels[value]}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="price">Selling price (MWK)</Label>
            <Input id="price" type="number" min={0} step={1} value={price} onChange={(event) => setPrice(event.target.value)} required />
          </div>
          <div>
            <Label htmlFor="original">Original price (MWK, optional)</Label>
            <Input id="original" type="number" min={0} step={1} value={originalPrice} onChange={(event) => setOriginalPrice(event.target.value)} />
            <FieldError>{Number(originalPrice) && Number(originalPrice) < Number(price) ? "Original price must be at least the selling price." : ""}</FieldError>
          </div>
        </div>
        <div className="mt-4">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={6} value={description} onChange={(event) => setDescription(event.target.value)} />
          <p className="mt-1 text-xs text-stone">Plain text. New lines are preserved. Do not claim authenticity here.</p>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Checkbox label="Featured" checked={featured} onChange={setFeatured} />
          <Checkbox label="New arrival" checked={isNew} onChange={setIsNew} />
          <Checkbox label="Best seller" checked={bestSeller} onChange={setBestSeller} />
          <Checkbox label="Active on storefront" checked={active} onChange={setActive} />
          <Checkbox
            label="Authenticity checked by the shop"
            checked={verifiedAuthentic}
            onChange={setVerifiedAuthentic}
          />
        </div>
        <p className="mt-1 text-xs text-stone">Only turn this on after you have checked this piece. The site will not say original unless this is on.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="popularity">Popularity rank (optional)</Label>
            <Input id="popularity" type="number" min={0} step={1} value={popularity} onChange={(event) => setPopularity(event.target.value)} />
          </div>
          <div>
            <Label htmlFor="stock">Product-level stock (only when no variants)</Label>
            <Input id="stock" type="number" min={0} step={1} value={stock} onChange={(event) => setStock(event.target.value)} />
          </div>
        </div>
      </Panel>

      <Panel title="Photos">
        <p className="mt-1 text-xs text-stone">JPEG, PNG, or WebP. Max 5MB each. First image is the card image.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {images.map((image, index) => (
            <div
              key={image.key}
              draggable
              onDragStart={() => { dragIndex.current = index; }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => { if (dragIndex.current !== null) moveImage(dragIndex.current, index); dragIndex.current = null; }}
              className="rounded-xl border border-sand bg-paper p-2"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-sand">
                <Image src={image.image_url} alt={image.alt} fill sizes="200px" className="object-cover" />
                <span className="absolute left-2 top-2 rounded bg-ink/80 px-2 py-0.5 text-xs text-paper">{index + 1}</span>
              </div>
              <Input value={image.alt} onChange={(event) => setImages((current) => current.map((item) => item.key === image.key ? { ...item, alt: event.target.value } : item))} placeholder="Alt text" aria-label={`Alt text for image ${index + 1}`} />
              <div className="mt-2 flex justify-between">
                <div className="flex gap-1">
                  <button type="button" onClick={() => index > 0 && moveImage(index, index - 1)} className="grid h-9 w-9 place-items-center rounded border border-sand" aria-label="Move image earlier"><ArrowUp size={14} /></button>
                  <button type="button" onClick={() => index < images.length - 1 && moveImage(index, index + 1)} className="grid h-9 w-9 place-items-center rounded border border-sand" aria-label="Move image later"><ArrowDown size={14} /></button>
                </div>
                <button type="button" onClick={() => setImages((current) => current.filter((item) => item.key !== image.key))} className="text-xs text-sale underline underline-offset-4">Remove</button>
              </div>
            </div>
          ))}
          {images.length < 8 ? (
            <label className="grid min-h-40 cursor-pointer place-items-center rounded-xl border border-dashed border-sand bg-paper p-4 text-center text-sm text-stone">
              <span>
                <Upload className="mx-auto mb-2" size={18} />
                {uploading ? "Uploading…" : "Add photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void uploadImage(file);
                    event.target.value = "";
                  }}
                />
              </span>
            </label>
          ) : null}
        </div>
      </Panel>

      <Panel title="Variants">
        <p className="mt-1 text-xs text-stone">
          {requiresVariant ? "At least one size or colour variant is required for this category." : "Leave empty to use product-level stock."}
        </p>
        <div className="mt-3 space-y-3">
          {variants.map((variant) => (
            <div key={variant.key} className="grid gap-2 rounded-xl border border-sand bg-paper p-3 sm:grid-cols-[1fr_1fr_0.8fr_1fr_auto]">
              <div>
                <Label>Size</Label>
                <Input value={variant.size} onChange={(event) => patchVariant(variant.key, { size: event.target.value })} placeholder="42 / M" />
              </div>
              <div>
                <Label>Colour</Label>
                <Input value={variant.colour} onChange={(event) => patchVariant(variant.key, { colour: event.target.value })} placeholder="Black" />
              </div>
              <div>
                <Label>Stock</Label>
                <Input type="number" min={0} step={1} value={variant.stock_quantity} onChange={(event) => patchVariant(variant.key, { stock_quantity: event.target.value })} />
              </div>
              <div>
                <Label>Price override</Label>
                <Input type="number" min={0} step={1} value={variant.price_override} onChange={(event) => patchVariant(variant.key, { price_override: event.target.value })} placeholder="Base price" />
              </div>
              <button type="button" onClick={() => setVariants((current) => current.filter((item) => item.key !== variant.key))} className="mt-5 grid h-11 w-11 place-items-center rounded-xl border border-sale text-sale" aria-label="Remove variant">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addVariant} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-ink px-4 text-sm"><Plus size={15} /> Add variant</button>
      </Panel>

      <Panel title="Specifications">
        <p className="mt-1 text-xs text-stone">Freeform detail. For iPhones, use the fields below; anything unknown will show as “Not stated” on the product page.</p>
        <div className="mt-3 space-y-2">
          {specifications.map((row, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
              <Input value={row.key} onChange={(event) => setSpecifications((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, key: event.target.value } : item))} placeholder="Key" aria-label="Specification key" />
              <Input value={row.value} onChange={(event) => setSpecifications((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, value: event.target.value } : item))} placeholder="Value" aria-label="Specification value" />
              <button type="button" onClick={() => setSpecifications((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="grid h-11 w-11 place-items-center rounded-xl border border-sale text-sale" aria-label="Remove specification"><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setSpecifications((current) => [...current, { key: "", value: "" }])} className="min-h-11 rounded-xl border border-ink px-4 text-sm">Add row</button>
          {categorySlug === "iphones" ? iphoneKeys.filter((key) => !specifications.some((row) => row.key === key)).map((key) => (
            <button key={key} type="button" onClick={() => setSpecifications((current) => [...current, { key, value: "" }])} className="min-h-11 rounded-xl border border-sand px-3 text-xs">{key.replaceAll("_", " ")}</button>
          )) : null}
        </div>
      </Panel>

      <Panel title="Measurements">
        <div className="mt-3 space-y-2">
          {measurements.map((row, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
              <Input value={row.key} onChange={(event) => setMeasurements((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, key: event.target.value } : item))} placeholder="Key" aria-label="Measurement key" />
              <Input value={row.value} onChange={(event) => setMeasurements((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, value: event.target.value } : item))} placeholder="Value" aria-label="Measurement value" />
              <button type="button" onClick={() => setMeasurements((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="grid h-11 w-11 place-items-center rounded-xl border border-sale text-sale" aria-label="Remove measurement"><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setMeasurements((current) => [...current, { key: "", value: "" }])} className="min-h-11 rounded-xl border border-ink px-4 text-sm">Add row</button>
          {measurementKeys.filter((key) => !measurements.some((row) => row.key === key)).map((key) => (
            <button key={key} type="button" onClick={() => setMeasurements((current) => [...current, { key, value: "" }])} className="min-h-11 rounded-xl border border-sand px-3 text-xs">{key}</button>
          ))}
        </div>
      </Panel>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-stone"><GripVertical className="mr-1 inline" size={13} /> Drag photos to reorder. Save stays on this page when editing.</p>
        <SoapBubbleButton type="submit" disabled={saving} className="px-5 text-sm font-medium">{saving ? "Saving…" : "Save product"}</SoapBubbleButton>
      </div>
    </form>
  );
}
