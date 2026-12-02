# BELLO$HXT Light-Blue Storefront Refresh — Plan

## Goal and constraints

Upgrade the existing BELLO$HXT storefront in place. Preserve the Supabase catalogue, admin-managed campaigns, Malawi/MWK pricing, stock checks, cart, checkout, WhatsApp handoff, existing routes, GitHub repository, Vercel project and custom domain. Use only real shop-managed imagery and catalogue data. Do not convert prices to AUD without a confirmed exchange rate, invent sizes or product relations, or advertise unsupported stores, account, loyalty or customer-portal features. The campaign image/copy/CTA remain editable from the existing admin tools.

## Design

- **Design movement:** Cool-toned menswear editorial, using airy white product surfaces and pale blue accents while letting real merchandise photography lead.
- **Core principles:** (1) Real product and campaign photography stays unobstructed. (2) Real prices, sizes and stock remain authoritative. (3) The visual system is light, readable and thin-lined rather than card-heavy. (4) Motion is restrained, pausable and accessible.
- **Color philosophy:** White `#FFFFFF` and mist-blue `#E8F4FC` / `#F4FAFE` surfaces set a clean, open field. Accent blue `#3D8FD4` supplies focus and action affordance; `#16324A` carries text; `#5C7A90` handles muted content; `#D3E6F4` defines light borders. Avoid beige, black bars and heavy shadows.
- **Layout paradigm:** Solid sticky white navigation above an approximately 70vh image-led campaign carousel. Place the campaign copy inside a compact white card, separate from the clothing. Follow with two horizontal product rails, a full-width shop-uploaded editorial image between them, then up to six data-backed recommendations and a light footer.
- **Signature elements:** Small tracked uppercase labels; deep-blue italic serif campaign title inside a white caption panel; a fixed pale-blue-ink Ghost Fibers canvas visible only around content edges and behind opaque photos.
- **Interaction philosophy:** The hero auto-advances every five seconds with pause-on-hover, arrows, dots, a progress indicator and a 600ms crossfade. Rails swipe horizontally and arrows advance one card. Product links remain usable; quick view is available from the recommendation tiles and includes real images, variants and add-to-bag behavior. Honor reduced-motion preferences.
- **Typography system:** Retain the loaded Outfit geometric sans for labels, prices and controls, and Fraunces italic for campaign headlines.
- **Brand essence:** A considered local edit of distinctive thrift and pre-owned finds for Lilongwe shoppers; assured, curated, grounded.
- **Brand voice:** Short and specific; keep admin-provided slide copy or use generic fallback wording that makes no unsupported claim. Do not adopt the prompt's sample capsule/collaboration names unless the shop enters them.
- **Wordmark & logo:** Retain the current BELLO$HXT / BY BRONGMAN wordmark or admin-uploaded logo.
- **Signature brand color:** `#3D8FD4`, used sparingly for actions and focus.

## Implementation approach

1. Add the official React Bits Ghost Fibers JavaScript/CSS source and MIT + Commons Clause license under `components/store/ghost-fibers/`; the copied component uses WebGL2 directly, so no new dependency is required. Set the supplied light-mode configuration, retain the corrected `className` template, mount one fixed non-interactive background behind storefront content, and pause it when reduced motion is requested. Do not tint opaque hero/product photos.
2. Rework the existing homepage hero as a real-slide carousel with 5-second autoplay, hover pause, 600ms crossfade, accessible arrows/dots and a progress bar. Continue using active Supabase `homepage_slides`; do not manufacture campaign identities or imagery. When fewer than three shop-uploaded slides exist, show the available slides instead of inventing content; the admin manager remains the route to add more.
3. Refresh the shared store header/footer and global color tokens to the supplied blue-and-white palette. Keep only actual working routes/controls in navigation; retain Shop, New Arrivals, categories, search, bag and WhatsApp. Do not create unsupported Stores, Loyalty, Account or Our Story functionality.
4. Compose two real-data homepage product rails and the existing editable promo image/copy between them. Display actual MWK prices, available variant sizes, the existing New marker, alternate uploaded images on hover and image fields that keep the full product visible. Keep the existing shop/category/product routes unchanged.
5. Add a data-backed “You may also like” recommendation section using unique active catalogue products not shown in either rail. Derive recommendation reasons only from available category/color/merchandising metadata; do not invent capsule or often-bought-together relationships. Provide quick view with up to three uploaded images, actual size/color variants, stock-aware add-to-bag, and up to three genuinely related products when available.
6. Use current Supabase/admin settings and slide fields; avoid a database migration unless implementation reveals an essential editable field cannot be represented by existing admin-backed data. Keep the empty/catalogue-short behavior truthful and graceful.
7. Preserve the existing repository structure and route manifest. Run applicable typecheck, lint, tests and production build; review the final change read-only; push the user-authorized change to the existing `main`, then verify Vercel deployment status and the same production domain.

## Project structure

- `app/(store)/page.tsx`: server-side homepage composition from active store settings, slides and real products.
- `app/(store)/layout.tsx` and `components/layout/store-bubble-shell.tsx`: fixed effect layering within the storefront shell.
- `components/store/ghost-fibers/`: official WebGL component and CSS.
- `components/store/homepage-hero.tsx`: accessible autoplay campaign carousel.
- `components/store/product-rail.tsx`, `components/store/product-recommendations.tsx` and quick-view UI: responsive rails and recommendations.
- `components/products/store-product-card.tsx`: shared product tile used in homepage and shop/catalogue pages.
- `components/layout/store-chrome.tsx` and `app/globals.css`: navigation, footer and color/motion tokens.
- `lib/catalog-types.ts`, `lib/storefront.ts` and a pure recommendation helper if needed: existing data shapes and truthful recommendation selection.
- `components/admin/homepage-manager.tsx` and existing settings editor: continue managing real campaign imagery and copy without new fictional defaults.

## Delivery boundaries

Do not alter order/customer/inventory records, payment collection, checkout semantics, WhatsApp messaging, authentication or admin permissions. Do not run a test purchase against production. Reuse the current GitHub `main`, Vercel project and verified domain; do not create a new project or alter DNS.
