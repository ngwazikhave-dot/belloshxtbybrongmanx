# BELLO$HXT by Brongman — project review

## Preview

The storefront preview is live at the forwarded development URL shared in the task. Verified: homepage HTTP 200, shop HTTP 200, and `/manus-routes.json` HTTP 200. The prior CSS compile failure was caused by an incomplete prebundled `node_modules` tree in the ZIP; a clean install from the existing lockfile restores the optional Linux Lightning CSS package. The homepage also now wraps its dynamic data loading in a Suspense boundary with a branded fallback, preventing Next's uncached-data-outside-Suspense warning.

## Project structure and features

- **Public shop:** home, catalogue, category and product pages, URL-backed shop filters, persistent cart, guest checkout, private order confirmation, and privacy information.
- **Order path:** server-side price/stock validation, transactional order persistence, status changes that apply stock effects, and WhatsApp handoff after save.
- **Admin:** login, dashboard, product CRUD, order operations, categories, store settings, and homepage-slide management.
- **Security design:** Supabase/Postgres/Auth/Storage; server-only service-role usage; row-level security; admin checks at page and mutation boundaries; per-order signed httpOnly confirmation cookie.

## Navigation map

See [navigation-map.png](./navigation-map.png) or edit [navigation-map.mmd](./navigation-map.mmd).

Shopper flow: `/` → `/shop` → `/category/:slug` → `/product/:slug` → `/cart` → `/checkout` → `/order/:orderNumber`. Privacy page: `/privacy`.

Admin flow: `/admin/login` → `/admin`; dashboard sections: `/admin/products` (new/edit), `/admin/orders` (detail/actions), `/admin/categories`, `/admin/settings`, and `/admin/homepage`.

## Changes made

1. Added a branded homepage loading fallback inside a React Suspense boundary around the homepage's live Supabase-backed data fetch.
2. Added `public/manus-routes.json`, enumerating all public and admin page routes and dynamic route patterns.
3. Restored the omitted Lightning CSS Linux optional module in the delivered dependency bundle; the lockfile already contained this package, and clean lockfile installation succeeds.
4. Preserved all original archive entries when creating the updated ZIP; added review/navigation documentation without pruning the archive's existing content.

## Review and remaining work

**Strengths:** Server-authoritative order totals and stock; transaction-oriented order lifecycle; order snapshots; user-scoped order confirmation; admin protections; good scope of documented manual QA. The App Router separates the public store, admin, APIs and system endpoints clearly.

**Still worth addressing:**

- `npm run lint` reports existing React Hooks issues in mounted-state/effect and imperative ref code, as well as `require()` style errors in the CommonJS test files and an ignored scratch-test file. This was not suppressed or mass-refactored in this change because those edits can affect interactive cart/menu/bubble behavior. Use the lint output as a follow-up cleanup list.
- Next warns that the repository's `middleware.ts` convention is deprecated in Next 16.4.6; its README says middleware is intentionally used for this version's production proxy behavior. Revisit when migrating framework versions.
- Before launch, complete the README's real-Supabase setup and manual QA against the connected database and WhatsApp flow; replace fictional sample products/placeholder photography with genuine listings. Do not publish seed inventory or unverified authenticity claims.

## Verification

- Clean `npm ci --include=optional --no-audit --no-fund`: passed.
- `npm run build`: passed; App Router routes generated.
- `npm test`: passed, 4/4 WhatsApp message tests.
- Preview: homepage 200, shop 200, route manifest 200.
- `npm run lint`: not clean (18 existing errors, 2 warnings; see notes above).

## Route inventory

| Route | Purpose | Access |
| --- | --- | --- |
| `/` | Store home | Public |
| `/shop` | Full catalogue and filters | Public |
| `/category/:slug` | Category listing | Public |
| `/product/:slug` | Product detail | Public |
| `/cart` | Shopping bag | Public |
| `/checkout` | Guest delivery and order submission | Public |
| `/order/:orderNumber` | Private confirmation | Per-order cookie required |
| `/privacy` | Privacy information | Public |
| `/admin/login` | Admin sign-in | Public sign-in page |
| `/admin` | Admin overview | Admin |
| `/admin/products` | Product catalogue management | Admin |
| `/admin/products/new` | Create product | Admin |
| `/admin/products/:id` | Edit product | Admin |
| `/admin/orders` | Order management | Admin |
| `/admin/orders/:orderNumber` | Order detail/actions | Admin |
| `/admin/categories` | Category management | Admin |
| `/admin/settings` | Store settings | Admin |
| `/admin/homepage` | Hero slides/homepage controls | Admin |
