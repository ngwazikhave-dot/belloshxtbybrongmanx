import { CartDrawer } from "@/components/cart/cart-drawer";
import { CartProvider } from "@/components/cart/cart-provider";
import { StoreChrome } from "@/components/layout/store-chrome";
import { StoreBubbleShell } from "@/components/layout/store-bubble-shell";
import { StorefrontBackground } from "@/components/store/storefront-background";
import { LocalListsProvider } from "@/components/store/local-lists";
import { getActiveCategories, getStoreSettings } from "@/lib/storefront";
import { connection } from "next/server";

export const instant = false;

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const [settings, categories] = await Promise.all([getStoreSettings(), getActiveCategories()]);

  return (
    <CartProvider>
      <LocalListsProvider>
        <StoreBubbleShell>
          <StorefrontBackground />
          <div className="storefront-theme relative z-10 min-h-screen">
            <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">Skip to content</a>
            <StoreChrome categories={categories} settings={settings}>
              <main id="main">{children}</main>
            </StoreChrome>
            <CartDrawer settings={settings} />
          </div>
        </StoreBubbleShell>
      </LocalListsProvider>
    </CartProvider>
  );
}
