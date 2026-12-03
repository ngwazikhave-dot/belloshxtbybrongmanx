"use client";

import Link from "next/link";
import { useLocalLists } from "@/components/store/local-lists";
import { StoreProductCard } from "@/components/products/store-product-card";
import { productStock, type StoreProduct } from "@/lib/catalog-types";

type LocalProductKind = "wishlist" | "recent";

export function LocalProductShelf({
  title,
  products,
  kind,
}: {
  title: string;
  products: StoreProduct[];
  kind: LocalProductKind;
}) {
  const { wishlistIds, recentIds, ready } = useLocalLists();
  const ids = kind === "wishlist" ? wishlistIds : recentIds;
  const productsById = new Map(products.filter((product) => productStock(product) > 0).map((product) => [product.id, product]));
  const resolvedProducts = ids
    .map((id) => productsById.get(id))
    .filter((product): product is StoreProduct => Boolean(product));
  const label = kind === "wishlist" ? "saved pieces" : "recently viewed pieces";

  return (
    <section aria-labelledby={`${kind}-shelf-title`}>
      <h2 id={`${kind}-shelf-title`} className="font-display text-3xl">{title}</h2>
      {!ready ? (
        <div className="mt-5 rounded-2xl border border-sand bg-card px-5 py-8 text-sm text-stone" role="status" aria-live="polite">
          Loading your {label}…
        </div>
      ) : resolvedProducts.length ? (
        <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4">
          {resolvedProducts.map((product) => <StoreProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-sand bg-card px-5 py-8">
          <p className="font-medium text-ink">
            {ids.length ? "Those finds are no longer available." : kind === "wishlist" ? "You haven’t saved any pieces yet." : "No recently viewed pieces yet."}
          </p>
          <p className="mt-2 max-w-lg text-sm leading-6 text-stone">
            {ids.length
              ? "Only currently available products can be shown here. Explore the shop for what’s on the floor now."
              : kind === "wishlist"
                ? "Save a piece while browsing and it will be kept here on this device."
                : "As you browse product pages, the latest finds will appear here on this device."}
          </p>
          <Link href="/shop" className="mt-5 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper">
            Browse the shop
          </Link>
        </div>
      )}
    </section>
  );
}

function WishlistContent({ products }: { products: StoreProduct[] }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[.18em] text-brass">YOUR EDIT</p>
      <h1 className="mt-2 font-display text-5xl">Wishlist.</h1>
      <p className="mt-4 max-w-xl text-stone">Your saved pieces stay in this browser, ready when you are.</p>
      <div className="mt-9">
        <LocalProductShelf title="Saved pieces" products={products} kind="wishlist" />
      </div>
      <div className="mt-14">
        <LocalProductShelf title="Recently viewed" products={products} kind="recent" />
      </div>
    </div>
  );
}

export function WishlistPage({ products }: { products: StoreProduct[] }) {
  return <WishlistContent products={products} />;
}
