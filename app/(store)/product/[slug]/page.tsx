import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ProductDetail } from "@/components/products/product-detail";
import { ProductHeader } from "@/components/products/product-header";
import { ProductGrid } from "@/components/products/store-product-card";
import { getActiveCategories, getProductBySlug, getRelatedProducts, getStoreSettings, productPrimaryImage, productStock } from "@/lib/storefront";
import { formatMWK } from "@/lib/money";

type Params = Promise<{ slug: string }>;

const getProduct = cache(getProductBySlug);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const image = productPrimaryImage(product);
  const description = product.description.slice(0, 140);
  return {
    title: product.name,
    description,
    openGraph: {
      title: `${product.name} · BELLO$HXT`,
      description,
      images: image ? [image.image_url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const [related, settings, categories] = await Promise.all([
    product.category ? getRelatedProducts(product.category.slug, product.id) : Promise.resolve([]),
    getStoreSettings(),
    getActiveCategories(),
  ]);
  const image = productPrimaryImage(product);
  const stock = productStock(product);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: image ? [image.image_url] : undefined,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "MWK",
      availability: stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/product/${product.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductHeader categories={categories} settings={settings} />
      <ProductDetail product={product} />
      {related.length >= 2 ? (
        <section className="mx-auto max-w-[1600px] px-4 pb-16 sm:px-8">
          <h2 className="font-display text-3xl">You may also like.</h2>
          <p className="mt-2 text-sm text-stone">More from {product.category?.name ?? "the floor"}. Prices from {formatMWK(Math.min(...related.map((item) => item.price)))}.</p>
          <div className="mt-6"><ProductGrid products={related} /></div>
        </section>
      ) : null}
    </>
  );
}
