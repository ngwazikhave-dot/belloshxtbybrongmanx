import type { Metadata } from "next";
import { WishlistPage } from "@/components/store/local-listing";
import { getActiveProducts } from "@/lib/storefront";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your browser-local collection of saved pieces at BELLO$HXT by Brongman.",
  robots: { index: false, follow: false },
};

export default async function WishlistRoute() {
  const products = await getActiveProducts();
  return <WishlistPage products={products} />;
}
