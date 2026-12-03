# BELLO$HXT Premium Editorial Storefront Refresh — Plan

## Goal and constraints

Upgrade the existing BELLO$HXT by Brongman application in place. The current user brief supersedes the previous pale-blue visual direction. Keep the existing Next.js App Router, Supabase catalogue/settings/media and admin workflows, guest cart/checkout/order path, Malawi phone handling, MWK prices, stock semantics, WhatsApp handoff, public/admin routes, GitHub repository, Vercel project, and custom domain. Do not reseed, migrate, or mutate customer, order, inventory, payment, or store data as part of visual work. Use only admin-uploaded product/campaign/category/social assets and facts supplied by the owner; do not invent products, campaigns, brand attributes, testimonials, measurements, stock, delivery promises, or policy terms.

The detailed user brief is the approved scope. Existing working features should be retained; fixes must remain additive and server-authoritative.

## Design

- **Design movement:** Premium editorial streetwear retail with a grounded, local curated-thrift character.
- **Core principles:** (1) Real catalogue and uploaded photography lead. (2) High-contrast dark surfaces and warm editorial typography establish hierarchy. (3) Lime is a precise action/focus accent, not a decorative wash. (4) Motion is quiet, purposeful, accessible, and reduced when requested.
- **Color philosophy:** `#101010` is the ink-black main canvas, `#242424` is the secondary surface, `#F4F1E8` is warm readable text/light-section paper, and `#C8F31D` is the ownable lime action accent. Muted copy uses neutral grey; borders are subtle and restrained. Keep cream sections as deliberate editorial breaks; avoid excessive gradients, glass, clutter, and heavy shadows.
- **Layout paradigm:** A narrow announcement strip and solid sticky navigation lead into a wide, asymmetrical campaign hero using the active admin slide. Place readable copy in its own quiet panel rather than over merchandise. Follow with data-driven New Arrivals/Best Finds, an editable admin promo, photographic active categories, brand story/how-it-works, recommendations, configured social links, and a useful footer. Shop/detail/cart/checkout/admin screens use a consistent editorial grid with clear product photography and pricing hierarchy.
- **Signature elements:** Condensed uppercase display type; small tracked editorial labels and fine rules; one lime detail for active states/primary calls to action.
- **Interaction philosophy:** Keep actual routes and actions discoverable. Respect touch and keyboard use, visible focus, labelled controls, safe admin-supplied URLs, and current availability; no decorative control may be a dead button.
- **Animation:** Restrained opacity/transform transitions only. Preserve existing carousel timing and accessible controls; pause on user interaction and reduced-motion. Avoid continuous decorative motion and layout-shifting hover effects.
- **Typography system:** Next-hosted `Barlow Condensed` for bold condensed displays and `Outfit` for interface/body copy. Keep Fraunces only if a restrained editorial accent remains useful; headings must follow the condensed hierarchy.
- **Brand essence:** First-grade curated fashion and streetwear finds for Lilongwe shoppers, with clear condition, stock, and MWK pricing; confident, local, considered.
- **Brand voice:** Brief, specific, and honest. Use the owner's tagline “First Grade. Best Finds. Better Prices.” and admin-entered campaign copy; no fabricated capsule/collaboration claims. Example lines: “Good finds. No guesswork.” “See the condition. Choose your size. Make it yours.”
- **Wordmark & logo:** Preserve the existing BELLO$HXT / BY BRONGMAN identity and admin-uploaded logo; do not substitute generated lettering.
- **Signature brand color:** Lime `#C8F31D`, reserved for primary actions, selected states, and small editorial punctuation.

## Implementation approach

1. Replace global pale-blue tokens with accessible neutral defaults and a scoped storefront palette so the storefront can be dark while protected admin/login screens remain readable. Set typography with the installed Next.js `next/font` workflow. Restyle existing header, mobile menu, footer, announcement and WhatsApp CTA without inventing routes or values.
2. Refresh the homepage using `getHomeData()` and admin-backed content: active hero slides; up to two distinct real-data rails; the configured promo/closing slide; only active categories with products and available category images; brand/how-it-works copy grounded in the approved brief and existing checkout; configured social links. Keep graceful empty states.
3. Restyle shop/category/product cards, filters and detail pages. Improve current stock/variant selection, optional attributes, actual uploaded image navigation, relevant badges, and related items. Derive brand filters only from existing non-empty product metadata; do not add a schema field or seed values. Hide missing measurements and other optional details.
4. Restyle cart, checkout and order confirmation while preserving guest checkout, current fields, totals/fee modes, idempotency, saved order snapshot, private order access, payment/order status distinction, and configured WhatsApp. Correct cart-resolution error and out-of-order synchronization so transient failures cannot erase a saved cart.
5. Keep protected admin authentication and current product/category/homepage/settings/order operations. Apply a coherent admin visual system without changing authorization or role policy. Add customer-side wishlist/recently-viewed/share/help UI only where it can use browser storage, current catalogue data, configured links, and truthful current settings; do not introduce accounts, payment claims, unconfigured delivery/returns promises, or unsupported store details.
6. Preserve metadata, robots/sitemap, responsive layouts, semantic landmarks, keyboard access, reduced-motion support, and real image descriptions. Add targeted regression coverage for changed pure behavior where possible.
7. Run the applicable targeted lint/type checks, existing tests and production build; inspect the final diff; commit only intended files to the existing GitHub `main` and verify the same Vercel project/domain when the build is complete.

## Project structure

- `app/globals.css`, `app/layout.tsx`: scoped theme tokens, global focus/motion rules, and Next-hosted typefaces/metadata.
- `app/(store)/layout.tsx`, `components/layout/store-chrome.tsx`, `components/layout/store-menu.tsx`: storefront wrapper, navigation, announcement, WhatsApp CTA and footer.
- `app/(store)/page.tsx`, `components/store/homepage-hero.tsx`, `components/store/product-rail.tsx`, `components/store/product-recommendations.tsx`: data-driven homepage and active admin campaign UI.
- `app/(store)/shop`, `app/(store)/category/[slug]`, `app/(store)/product/[slug]`, `components/products/*`, `lib/storefront.ts`, `lib/recommendations.ts`: discovery, detail, media, variants and related catalogue data.
- `components/cart/*`, `components/checkout/*`, `lib/actions/cart.ts`, `lib/actions/place-order.ts`, `lib/cart.ts`, `lib/orders.ts`: guest cart/order flow; retain server-side RPC authority.
- `app/admin/*`, `components/admin/*`, `lib/actions/admin-*`, `lib/admin-data.ts`, `lib/auth.ts`, `supabase/migrations/*`: existing protected admin and schema; do not reset or rewrite production data.
- `tests/*`, `public/manus-routes.json`: regression checks and route manifest; keep the manifest synchronized if adding routes.

## Delivery boundaries

No customer/account system, fake payment method, unsupported location/shipping/returns promise, product or campaign seed data, database migration, production test order, or changes to customer/order/stock/payment records. Keep `ngwazikhave-dot/belloshxtbybrongmanx`, `main`, the existing Vercel project, and `belloshxtbybrongman.us.ci`; no new project or DNS changes.
