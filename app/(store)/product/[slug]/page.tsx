import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ProductDetail } from "@/components/products/product-detail";
import { ProductGrid } from "@/components/products/store-product-card";
import { getProductBySlug, getRelatedProducts, getStoreSettings, productPrimaryImage, productStock } from "@/lib/storefront";
import { formatMWK } from "@/lib/money";
import { productConditionLabel } from "@/lib/catalog-types";

type Params = Promise<{ slug: string }>;
const getProduct = cache(getProductBySlug);
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://belloshxtbybrongman.us.ci";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const image = productPrimaryImage(product);
  const productUrl = `${siteUrl}/product/${product.slug}`;
  const description = product.description.trim().slice(0, 155) || `${product.name} — ${productConditionLabel(product)}. Browse current stock and MWK pricing at BELLO$HXT by Brongman.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: productUrl },
    openGraph: {
      type: "website",
      siteName: "BELLO$HXT by Brongman",
      url: productUrl,
      title: `${product.name} · BELLO$HXT`,
      description,
      images: image ? [image.image_url] : undefined,
    },
    twitter: {
      card: "summary_large_image",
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
  const [related, settings] = await Promise.all([
    product.category ? getRelatedProducts(product.category.slug, product.id) : Promise.resolve([]),
    getStoreSettings(),
  ]);
  const image = productPrimaryImage(product);
  const stock = productStock(product);
  const productUrl = `${siteUrl}/product/${product.slug}`;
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
      url: productUrl,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetail product={product} whatsappE164={settings.whatsapp_e164} productUrl={productUrl} />
      {related.length > 0 ? (
        <section className="mx-auto max-w-[1600px] px-4 pb-16 sm:px-8">
          <h2 className="font-display text-3xl">You may also like.</h2>
          <p className="mt-2 text-sm text-stone">More from {product.category?.name ?? "the floor"}. Prices from {formatMWK(Math.min(...related.map((item) => item.price)))}.</p>
          <div className="mt-6"><ProductGrid products={related} /></div>
        </section>
      ) : null}
    </>
  );
}
