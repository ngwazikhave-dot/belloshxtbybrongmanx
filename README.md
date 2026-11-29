# BELLO$HXT by Brongman

Repository description: thrift e commerce.

Premium first-grade thrift storefront for Lilongwe, Malawi. Next.js App Router, TypeScript, Tailwind CSS, Supabase Postgres/Auth/Storage, guest checkout, and WhatsApp handoff. Every order is saved in Postgres before WhatsApp opens. Prices, stock, delivery, and totals are calculated on the server.

## What is in the app

- Storefront: home, shop with shareable filters, categories, product detail, cart drawer and page, guest checkout, private confirmation, privacy.
- Admin: email/password sign in and password recovery, dashboard, product CRUD with image uploads and variants, order operations with stock effects, categories, store settings, banner, homepage toggles, homepage slides.
- Interface: soap-bubble glass controls from `components/soap-bubble` wrap storefront and admin actions, with a shared light material in `lib/soap-bubble-theme.ts`. The homepage hero uses `FlexCarousel` for two or more active slides and a still image for one.
- Security: RLS on every table, service-role only on the server, admin checks in the layout and in every mutation, httpOnly per-order confirmation cookie, rate limits stored in Postgres.

## 1. Create a Supabase project

Create a project at [supabase.com](https://supabase.com). Copy the project URL, anon key, and service-role key from Project Settings → API.

## 2. Run migrations, then seed

Install the Supabase CLI, link the project, and push the SQL in order:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

Or paste these files into the SQL editor in this order:

1. `supabase/migrations/20261122164900_bello_storefront.sql`
2. `supabase/migrations/20261122190000_order_functions.sql`
3. `supabase/migrations/20261123120000_order_operations.sql`
4. `supabase/migrations/20261123130000_admin_save_product.sql`
5. `supabase/migrations/20261124120000_harden_function_grants.sql`
6. `supabase/migrations/20261124130000_homepage_slides.sql`
7. `supabase/migrations/20261124150000_fix_place_order_ambiguity.sql`

For a one-paste setup, use `supabase/setup.sql`. It combines all seven migrations in the same order, including the checkout fix.

Then run `supabase/seed.sql` in development only. It adds four categories, ten sample products, variants for clothing and shoes, two iPhones with honest condition notes, and a quote-mode delivery setting. All seed products have `verified_authentic = false`.

## 3. Create the storage bucket

The migrations create a public `catalogue` bucket with a 5MB limit and JPEG/PNG/WebP allow-list. If your Supabase project already has it, confirm:

- Bucket name: `catalogue`
- Public: yes
- File size limit: 5MB
- MIME types: `image/jpeg`, `image/png`, `image/webp`
- No SVG uploads

Uploads run through server actions after an admin check, using the service role.

## 4. Create the first auth user

In the Supabase dashboard: Authentication → Users → Add user. Set an email and password. Do not enable public sign-up in the app; there is no sign-up page.

## 5. Insert the matching admin profile

Copy the new user's UUID and run:

```sql
insert into public.admin_profiles (auth_user_id, full_name, role, is_active)
values ('<auth-user-uuid>', 'Your Name', 'owner', true);
```

Only users with an active `admin_profiles` row can open `/admin` or run admin actions. Admins can request a recovery email at `/admin/forgot-password`; the emailed link returns through `/admin/auth/callback` before opening the protected `/admin/reset-password` form. Public sign-up remains disabled.

## 6. Fill `.env.local`

```text
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
ORDER_IP_SALT=<unique-random-value-at-least-32-characters>
ORDER_COOKIE_SECRET=<different-random-value-at-least-32-characters>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Copy `.env.example` to `.env.local` and fill in the values. Never commit real keys. `SUPABASE_SERVICE_ROLE_KEY` is server-only and must never be prefixed with `NEXT_PUBLIC_`.

In production, set both `ORDER_COOKIE_SECRET` and `ORDER_IP_SALT` to separate, randomly generated values of at least 32 characters. For example, run `openssl rand -base64 48` twice and use one result for each variable. Checkout fails closed if either secret is missing or too short, and private order confirmation fails closed if `ORDER_COOKIE_SECRET` is missing or too short; development fallbacks are never used in production.

In Supabase Authentication → URL Configuration, set the site URL for the current deployment and add the exact callback URLs to the Redirect URLs allow list: `http://localhost:3000/admin/auth/callback` for local development and `https://<your-production-domain>/admin/auth/callback` for production. Recovery links use the configured `NEXT_PUBLIC_SITE_URL`; configure the project's email provider/templates so admin users can receive them.

## 7. Run locally

```bash
npm install
npm run dev
npm run build
npm test
```

`npm test` compiles the pure WhatsApp builder, admin-auth validation helpers, and order-secret resolver, then tests WhatsApp message/URL cases, recovery-email and new-password validation, and production secret requirements.

## 8. Deploy on Vercel

Import the repository, add the same environment variables, and set `NEXT_PUBLIC_SITE_URL` to the production origin (for example `https://belloshit.example`). Add both that origin and the exact `/admin/auth/callback` URL to Supabase Auth → URL configuration so recovery links return to the deployed app.

## 9. Replace seed products

Delete or deactivate seed products and upload real photographs with honest condition notes before announcing the shop. Do not turn on `verified_authentic` unless a person has checked the item.

## Architecture notes

- `app/(store)` contains the public shop and its cart provider.
- `app/admin/(dashboard)` is guarded by `requireAdminPage()`. `/admin/login` and `/admin/forgot-password` are public; `/admin/auth/callback` exchanges Supabase's one-time recovery code and only permits an active admin through to `/admin/reset-password`.
- `lib/actions/place-order.ts` calls the transactional `place_order` Postgres function with the service role.
- `place_order` reloads every line, validates cumulative stock, recomputes prices, allocates `BSB-YEAR-NNNN`, and inserts the order and snapshots in one transaction. Stock is unchanged until an admin confirms.
- `transition_order` enforces the legal status graph and moves stock in the same transaction.
- `app/(store)/order/[orderNumber]` only renders when the per-order httpOnly cookie is present. The signed cookie is verified in `middleware.ts` and again in the page, so a shared link returns 404.
- `middleware.ts` gates `/admin` and `/order`. The newer `proxy.ts` file name is not registered by the Turbopack production build in Next 16.4.6, so this repository keeps the supported `middleware.ts` convention until that is fixed upstream.
- `localStorage` key `bello.cart.v1` stores only product/variant ids and quantities. Names, prices, images, and stock are rehydrated from Postgres through `resolveCart`.
- The WhatsApp number is always read from `store_settings` at send time.
- `lib/orders.ts` is a pure message builder with no browser or database imports.
- `components/store/flex-carousel.tsx` is a client-only, pointer-draggable carousel with snapping, keyboard arrows, focus-on-click, captions, and optional autoplay. `captureWheel` is off so the page keeps vertical scroll.
- `components/layout/store-bubble-shell.tsx` supplies one shared bubble backdrop; `SoapBubbleButton`, `SoapBubbleIconButton`, `SoapBubbleSearch`, `SoapBubbleToggle`, and `SoapBubbleMenu` are used in the header, shop filters, product detail, checkout, and admin forms.

## Manual QA script

Run this against a real Supabase project at 390px width, then 1440px.

### Shopper

1. Homepage loads. Bands with no products are absent. Hero text is readable over the scrim.
2. Shop: type a search, choose a condition, sort by price, change page. Refresh: URL params survive and results match.
3. Open a shoe, choose a size, add to bag. Refresh: the line remains with the database price and stock cap.
4. Press + past stock: the stepper stops and shows “Only N left”.
5. Checkout with `0712345678` or an empty address: the form refuses and nothing is sent.
6. Deny location: the order can still be placed with a typed address and landmark.
7. Allow location and place another order: coordinates and a Google Maps link appear in the WhatsApp text.
8. Before WhatsApp opens, confirm the row exists in `orders` and `order_items` with status `pending_confirmation`, and the reference matches `BSB-YYYY-NNNN`.
9. Go offline before submit: an error appears, WhatsApp does not open, and the cart is not cleared.
10. Double-click submit: only one order exists for that idempotency key.
11. Block the WhatsApp popup: the confirmation page still renders with a working button.
12. Open the same `/order/BSB-...` URL in a second browser without the cookie: 404.
13. Deactivate a product in admin, reload the shopper cart: the line disappears and the removal toast appears.

### Admin

14. Signed out, visit `/admin/products`: redirect to login. Call an admin server action without a session: it fails.
15. Request recovery for an admin email and for an unknown email: both show the same confirmation. Open the email link in the same browser, set a matching password of at least 8 characters, then sign in with the new password. An expired or invalid link returns to login with an error. A non-admin or inactive account must not reach the reset form or change its password.
16. Enable/disable each homepage band and save a promo image/title/CTA in admin settings; verify each change appears or disappears on the storefront as expected.
17. Create a product with two uploaded photos, a size variant, and “Featured”. It appears on the storefront without a redeploy.
18. Save an iPhone with a disclosed defect. It appears on the product page. With `verified_authentic` off, no original/genuine claim is shown.
19. New order appears in the dashboard. Confirming it reduces the right variant stock. Cancelling after confirm restores it. Confirming with insufficient stock fails and leaves the previous status.
20. With at least 301 test orders, search for an older order by reference and by its customer's name/phone. The older matches remain discoverable.
21. Change a product price. The old order snapshot does not change.
22. Try deleting a category with products: blocked with a product count.
23. Change the WhatsApp number in settings. The floating button and the next confirmation link use the new number.

### Quality and security

24. No horizontal overflow at 375, 390, 430, 768, 1440 on home, shop, category, product, cart, checkout, and admin orders.
25. Complete the menu, cart drawer, checkout, and product form with the keyboard only. Escape closes overlays and focus returns.
26. Enable `prefers-reduced-motion: reduce`: card/hero travel and drawer slide are removed, count still updates.
27. Browser console is free of errors. Grid images are optimized, not multi-megabyte originals.
28. `npm run build` succeeds.
29. With only the anon key, `select` on `orders` and `customers` returns no rows.
30. `/robots.txt` disallows `/admin`, `/checkout`, `/cart`, and `/order`. `/sitemap.xml` lists only public catalogue routes.

## Known development-only values

- Local neutral SVGs in `public/branding` stand in for photography.
- Seed products are fictional.
- Local development uses non-production fallback values for order signing and IP hashing. Production must use separate, unique random secrets of at least 32 characters for both `ORDER_COOKIE_SECRET` and `ORDER_IP_SALT`.
