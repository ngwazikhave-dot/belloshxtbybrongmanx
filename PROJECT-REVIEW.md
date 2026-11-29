# BELLO$HXT by Brongman — project review

## Preview

The storefront preview is live at the forwarded development URL shared in the task. Verified: homepage HTTP 200, shop HTTP 200, and `/manus-routes.json` HTTP 200. The prior CSS compile failure was caused by an incomplete prebundled `node_modules` tree in the ZIP; a clean install from the existing lockfile restores the optional Linux Lightning CSS package. The homepage also now wraps its dynamic data loading in a Suspense boundary with a branded fallback, preventing Next's uncached-data-outside-Suspense warning.

## Project structure and features

- **Public shop:** home, catalogue, category and product pages, URL-backed shop filters, persistent cart, guest checkout, private order confirmation, and privacy information.
- **Order path:** server-side price/stock validation, transactional order persistence, status changes that apply stock effects, and WhatsApp handoff after save.
- **Admin:** login and password recovery, dashboard, product CRUD, order operations, categories, store settings, and homepage-slide management.
- **Setup:** committed `.env.example` template for the variables already listed in the README.
- **Security design:** Supabase/Postgres/Auth/Storage; server-only service-role usage; row-level security; admin checks at page and mutation boundaries; per-order signed httpOnly confirmation cookie.

## Navigation map

See [navigation-map.png](./navigation-map.png) or edit [navigation-map.mmd](./navigation-map.mmd).

Shopper flow: `/` → `/shop` → `/category/:slug` → `/product/:slug` → `/cart` → `/checkout` → `/order/:orderNumber`. Privacy page: `/privacy`.

Admin flow: `/admin/login` → `/admin`; recovery: `/admin/forgot-password` → `/admin/auth/callback` → `/admin/reset-password`. Dashboard sections: `/admin/products` (new/edit), `/admin/orders` (detail/actions), `/admin/categories`, `/admin/settings`, and `/admin/homepage`.

## Changes made

1. Added a branded homepage loading fallback inside a React Suspense boundary around the homepage's live Supabase-backed data fetch.
2. Added `public/manus-routes.json`, enumerating all public and admin page routes and dynamic route patterns.
3. Restored the omitted Lightning CSS Linux optional module in the delivered dependency bundle; the lockfile already contained this package, and clean lockfile installation succeeds.
4. Preserved all original archive entries when creating the updated ZIP; added review/navigation documentation without pruning the archive's existing content.
5. Added the missing admin password-recovery request, Supabase PKCE callback, protected password-update form, validation tests, and route documentation.
6. Added the missing `.env.example` template referenced by the setup guide and allowed only that placeholder file through `.gitignore`.

## Review and remaining work

**Strengths:** Server-authoritative order totals and stock; transaction-oriented order lifecycle; order snapshots; user-scoped order confirmation; admin protections; good scope of documented manual QA. The App Router separates the public store, admin, APIs and system endpoints clearly.

**Still worth addressing:**

- Full `npm run lint` still reports unrelated React Hooks/ref issues in existing soap-bubble code, a catalogue warning, and CommonJS import errors in the pre-existing WhatsApp tests. All changed TypeScript and ESM recovery files pass targeted ESLint; the unrelated lint cleanup is left as follow-up work.
- Next warns that the repository's `middleware.ts` convention is deprecated in Next 16.4.6; its README says middleware is intentionally used for this version's production proxy behavior. Revisit when migrating framework versions.
- Before launch, complete the README's real-Supabase setup and manual QA against the connected database and WhatsApp flow; replace fictional sample products/placeholder photography with genuine listings. Do not publish seed inventory or unverified authenticity claims.

## Verification

- Clean `npm ci --include=optional --no-audit --no-fund`: passed.
- `npm run build`: passed; recovery callback and reset page are request-rendered routes.
- `npm test`: passed, 6/6 tests (four WhatsApp cases and two recovery-validation cases).
- Targeted ESLint on changed application and recovery-test files: passed.
- Preview: homepage 200, shop 200, route manifest 200.
- `npm run lint`: not clean (19 unrelated errors, 2 warnings; see notes above).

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
| `/admin/forgot-password` | Request an admin password recovery email | Public, enumeration-safe response |
| `/admin/auth/callback` | Exchange the one-time Supabase recovery code | Public callback; checks active admin |
| `/admin/reset-password` | Set a new admin password | Active admin session required |
| `/admin` | Admin overview | Admin |
| `/admin/products` | Product catalogue management | Admin |
| `/admin/products/new` | Create product | Admin |
| `/admin/products/:id` | Edit product | Admin |
| `/admin/orders` | Order management | Admin |
| `/admin/orders/:orderNumber` | Order detail/actions | Admin |
| `/admin/categories` | Category management | Admin |
| `/admin/settings` | Store settings | Admin |
| `/admin/homepage` | Hero slides/homepage controls | Admin |
