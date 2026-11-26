"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { StoreCategory } from "@/lib/catalog-types";
import { conditionLabels, conditionValues } from "@/lib/conditions";
import { SoapBubbleSearch } from "@/components/soap-bubble";

type Props = {
  sizes: string[];
  categories?: StoreCategory[];
  lockedCategory?: string;
  resultCount: number;
};

export function ProductFilters({ sizes, categories = [], lockedCategory, resultCount }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get("q") ?? "");
  }, [searchParams]);

  const update = (patch: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    params.delete("page");
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  };

  useEffect(() => {
    const current = searchParams.get("q") ?? "";
    if (search === current) return;
    const handle = setTimeout(() => update({ q: search.trim() || null }), 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const activeFilters = ["q", "category", "condition", "size", "min", "max"].filter((key) => Boolean(searchParams.get(key)));

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3 md:hidden">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 items-center gap-2 rounded-full border border-ink px-4 text-sm"
          aria-expanded={open}
        >
          <SlidersHorizontal size={16} /> Filters {activeFilters.length ? `(${activeFilters.length})` : ""}
        </button>
        <span className="text-sm text-stone">{pending ? "Updating…" : `${resultCount} finds`}</span>
      </div>

      <div className={`${open ? "block" : "hidden"} mt-4 rounded-[20px] border border-sand bg-card p-4 md:mt-0 md:block`}>
        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <label className="text-xs font-medium text-stone">
            Search
            <SoapBubbleSearch
              id="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name or description"
              aria-label="Search products"
              className="mt-1.5 w-full"
            />
          </label>

          {!lockedCategory && categories.length ? (
            <label className="text-xs font-medium text-stone">
              Category
              <select
                value={searchParams.get("category") ?? ""}
                onChange={(event) => update({ category: event.target.value || null })}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-sand bg-paper px-3 text-sm text-ink"
              >
                <option value="">All</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>{category.name}</option>
                ))}
              </select>
            </label>
          ) : null}

          <label className="text-xs font-medium text-stone">
            Condition
            <select
              value={searchParams.get("condition") ?? ""}
              onChange={(event) => update({ condition: event.target.value || null })}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-sand bg-paper px-3 text-sm text-ink"
            >
              <option value="">Any</option>
              {conditionValues.map((condition) => (
                <option key={condition} value={condition}>{conditionLabels[condition]}</option>
              ))}
            </select>
          </label>

          <label className="text-xs font-medium text-stone">
            Size
            <select
              value={searchParams.get("size") ?? ""}
              onChange={(event) => update({ size: event.target.value || null })}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-sand bg-paper px-3 text-sm text-ink"
              disabled={!sizes.length}
            >
              <option value="">Any</option>
              {sizes.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>

          <label className="text-xs font-medium text-stone">
            Sort
            <select
              value={searchParams.get("sort") ?? "newest"}
              onChange={(event) => update({ sort: event.target.value === "newest" ? null : event.target.value })}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-sand bg-paper px-3 text-sm text-ink"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="popularity">Popularity</option>
            </select>
          </label>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 md:max-w-sm">
          <label className="text-xs font-medium text-stone">
            Min price (MWK)
            <input
              key={`min-${searchParams.get("min") ?? ""}`}
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={searchParams.get("min") ?? ""}
              onBlur={(event) => update({ min: event.target.value || null })}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-sand bg-paper px-3 text-sm text-ink"
              placeholder="0"
            />
          </label>
          <label className="text-xs font-medium text-stone">
            Max price (MWK)
            <input
              key={`max-${searchParams.get("max") ?? ""}`}
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={searchParams.get("max") ?? ""}
              onBlur={(event) => update({ max: event.target.value || null })}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-sand bg-paper px-3 text-sm text-ink"
              placeholder="Any"
            />
          </label>
        </div>

        {activeFilters.length ? (
          <button type="button" onClick={() => update({ q: null, category: null, condition: null, size: null, min: null, max: null })} className="mt-4 inline-flex items-center gap-2 text-sm underline underline-offset-4">
            <X size={14} /> Clear filters
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function Pagination({
  page,
  pageCount,
  total,
}: {
  page: number;
  pageCount: number;
  total: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (pageCount <= 1) return <p className="mt-6 text-sm text-stone">{total} finds</p>;

  const go = (next: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next <= 1) params.delete("page");
    else params.set("page", String(next));
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <nav className="mt-8 flex items-center justify-between gap-3 border-t border-sand pt-6" aria-label="Pagination">
      <button type="button" onClick={() => go(page - 1)} disabled={page <= 1} className="min-h-11 rounded-full border border-ink px-4 text-sm disabled:opacity-40">
        Previous
      </button>
      <p className="text-sm text-stone">Page {page} of {pageCount} · {total} finds</p>
      <button type="button" onClick={() => go(page + 1)} disabled={page >= pageCount} className="min-h-11 rounded-full border border-ink px-4 text-sm disabled:opacity-40">
        Next
      </button>
    </nav>
  );
}
