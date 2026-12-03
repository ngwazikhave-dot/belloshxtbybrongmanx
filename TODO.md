# BELLO$HXT Premium Editorial Storefront Refresh — ToDo

## 1. Stage 1 audit of the existing repository

- [x] Inspect the existing codebase, framework, components, database shape, API routes, authentication, product management, checkout and existing functionality before changing the application.
- [x] Report which architecture and customer/admin features already work; identify functional gaps separately from the requested visual redesign.
  - Evidence: read-only audit covered homepage/chrome; shop/category/product; cart/checkout/orders/WhatsApp; admin/auth/catalog/order operations; assets/accessibility/performance/SEO/tests. No database query or write was made.

## 2. Premium editorial design system, header, homepage and footer

- [x] Use the user-specified design system: main background `#101010`; secondary dark background `#242424`; light section background `#F4F1E8`; accent `#C8F31D`; secondary text `#888888`; bold condensed display typography and clean modern sans-serif body text; large fashion photography; strong whitespace, consistent spacing and clear hierarchy; subtle transitions, image hover effects and refined micro-interactions; restrained rounded corners; avoid generic template-like layouts, excessive gradients, excessive glassmorphism, clutter and unnecessary animations.
- [x] Create a slim promotional announcement bar; sticky responsive navigation; BELLO$HXT brand logo; Home, Shop, Categories, About and Cart navigation; professional footer with contact, WhatsApp, policies and configured social links. Do not invent missing email/phone/social/policy/contact details or non-working routes.
- [x] Create a large editorial hero with authentic admin-uploaded fashion photography, strong headline and “Shop Collection”/configured CTA. Preserve admin-managed slides/copy/links and safe destinations; never invent campaign names, customer images or product photographs.
- [x] Provide New Arrivals, Featured Collections, Shop by Category photographic cards, Best Finds, Brand Story, How It Works and Social Media Showcase using active database data, settings, approved brand facts and existing configured links. Do not prominently show empty categories on the homepage; do not present catalogue images as customer/social testimonials.
- [x] Keep the existing data-backed home rows, editable promo and campaign slide behavior; preserve Malawi/Lilongwe identity, configured store content and graceful catalogue-empty behavior.

## 3. Shop, category, product cards and product details

- [x] Provide responsive product browsing with instant search; filter by category, brand, size, condition and price; sort by newest, ascending/descending price and popularity only where supported; show total products found; provide clear filters; show a clean empty state and do not prominently show empty categories on the homepage.
- [x] Maintain MWK currency. Product cards display consistent 4:5 actual product photography, product name, brand only when stored, MWK price, condition, available sizes, stock status, new-arrival badge where applicable, and a hover image transition. Provide quick add only when no required variant choice is needed.
- [x] Product badges accurately represent NEW, FIRST GRADE, VERY GOOD, LOW STOCK and SOLD OUT based only on actual catalogue/stock data. Do not invent brand names or a low-stock quantity threshold; hide unsupported badge values.
- [x] Product details provide a large image gallery with thumbnails, image zoom, mobile swipe navigation, product name/brand/price/condition, available size selector, colour selector where applicable, quantity selection validated against current stock, actual product measurements/fit only when supplied, full description, condition notes/disclosed imperfections, delivery information grounded in configured settings, related in-stock products, WhatsApp enquiry, Add to cart, and clear stock availability.
- [x] Hide optional product attributes when no actual value is supplied. Never display placeholder measurements such as `00`. Keep current routes and real admin-managed catalogue authoritative.

## 4. Guest cart, checkout and order confirmation

- [x] Preserve the existing persistent guest cart, line merge/removal/quantity adjustment, MWK subtotal, delivery modes, live catalogue re-resolution, checkout validation, idempotency, order-number/snapshot creation, private order confirmation, stock validation and WhatsApp handoff.
  - Evidence: `components/cart/*`, `components/checkout/*`, `lib/actions/place-order.ts`, and existing Supabase order RPC/status migrations.
- [ ] Restyle the cart as an accessible slide-out drawer and full cart page with actual product thumbnails, size/colour details, quantity adjustment, remove item, subtotal, configured delivery fee, grand total and clear empty state. Validate that stale/unavailable/duplicate unique thrift items cannot be oversold; do not change existing stock-transition semantics.
- [x] Preserve guest checkout with full name, phone number, delivery location, optional GPS coordinates only with permission, landmark/address and additional order notes; display a final order summary before submission. Keep delivery charges configurable by admin and show manual confirmation when settings use quote mode.
- [x] After securely saving an order, retain the unique order number and preformatted WhatsApp message containing order number, customer name/phone, products, variants, quantities, item totals, delivery fee, grand total and delivery address; use the configured store WhatsApp number.
- [x] Do not claim payment is completed because a customer opens WhatsApp; keep order confirmation and payment confirmation separate. Do not add fake card/mobile-money functionality or alter payment data.
- [x] Ensure transient cart-resolution errors cannot erase local cart lines and that older asynchronous sync responses cannot overwrite newer user edits.

## 5. Protected admin and order management

- [x] Preserve existing secure server-side authentication/authorization, password recovery, product CRUD and image upload, category management, variants/stock/condition, homepage slide/settings editors, delivery fee configuration and order status workflows.
  - Evidence: protected `/admin` routes/actions, Supabase Auth/admin profile checks, server-side validation and service-role operations already exist.
- [ ] Apply a coherent, readable responsive editorial admin UI to the existing dashboard without weakening authorization or adding unsupported account provisioning.
- [ ] Maintain overview totals for orders/revenue/stock, product CRUD and multiple image uploads, product category/size/colour/variant/stock/condition management, order/customer details and legal order status updates, delivery configuration, reports, CSV product import/export, search/filters, and truthful low-stock/sold-out alerts. Any new admin action must persist through existing secured database behavior and validate on the server; do not make test mutations to live records.

## 6. Additional customer features, responsiveness, performance and accessibility

- [x] Add a wishlist using local browser storage without mandatory registration; add recently viewed products, WhatsApp product sharing, a size guide only where actual size/measurement data is available, delivery/returns information and FAQs using verified current settings, contact/store information, and a WhatsApp floating contact button using the configured number. Do not invent return terms, delivery rates/times, store locations, account/loyalty features or social identities.
- [x] Optimise product images through the existing Next Image/remote-image path using modern uploaded formats; lazy-load below-the-fold images; avoid unnecessary large JavaScript bundles.
- [ ] Keep semantic HTML, descriptive alt text, adequate contrast, keyboard-accessible navigation and visible focus indicators; display loading, success and error states; validate forms on the server.
- [ ] Optimise mobile, tablet and desktop: compact sticky navigation, accessible menu drawer, two-column mobile product grid where appropriate, touch-friendly controls, correctly sized images, optional bottom navigation only if it does not duplicate/obscure existing controls, and accessible WhatsApp checkout access.
- [x] Preserve existing metadata, social sharing previews, sitemap/robots behavior and route manifest; correct only demonstrably broken placeholder metadata/assets without inventing business details.

## 7. Preserve business rules and verify the existing production site

- [x] Treat BELLO$HXT as a Malawi-based fashion store; use MWK consistently; preserve configured WhatsApp; keep guest checkout; manage products/orders through protected admin; maintain accurate unique-item inventory; protect customer data; do not introduce fake payment, delivery rates, testimonials or product stock.
- [x] Keep the same Supabase data/project, routes, GitHub repository `ngwazikhave-dot/belloshxtbybrongmanx`, branch `main`, Vercel project and custom domain `belloshxtbybrongman.us.ci`; do not create a project or change DNS. This storefront refresh created no test order and made no changes to existing customer/order/stock/payment data.
- [x] Run targeted lint, TypeScript checks, tests and a production build. Add or update focused regression coverage for any changed pure logic; distinguish pre-existing repository-wide lint failures from new issues.
- [x] Review the final diff for accessibility, truthful data, and safe server/client boundaries; push intended changes to the existing `main` without force-pushing; verify the Vercel deployment completed, the existing custom domain responds, and fresh requests succeed.
  - Evidence: commit `09f85a4` was pushed to `main`; GitHub's Vercel status reported “Deployment has completed.” The custom domain returned HTTP 200 for the home, help, wishlist, shop and a real product page. No project, DNS, or production data changes were made.
  - Limitation: an unknown product slug still streams HTTP 200 with `noindex`. With Next.js Cache Components, `notFound()` cannot change the status after streaming has begun; a true 404 needs the existence check before the PPR shell. The existing architecture was retained. See [notFound](https://nextjs.org/docs/app/api-reference/functions/not-found) and [Cache Components](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents).
