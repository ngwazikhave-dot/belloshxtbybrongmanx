# BELLO$HXT Editorial Storefront Refresh — Plan

## Goal
Refresh the BELLO$HXT storefront toward the supplied premium menswear editorial direction while keeping the existing Malawi store, catalogue, checkout, WhatsApp order flow, Supabase data, and Vercel custom domain. The public UI should use real campaign/product imagery already uploaded by the shop; products, prices, variants, inventory and stock state must continue to come from the existing catalogue. Do not copy ZANEROBE/Aimé Leon Dore/Kith/Nate Robinson marks or imply their endorsement, do not invent merchandise, and do not advertise worldwide/free shipping because the current delivery setting is a quote.

## Design

- **Design movement:** Quiet luxury streetwear editorial, adapted for BELLO$HXT’s local thrift and pre-owned catalogue rather than copying another retailer.
- **Core principles:** (1) Real shop-uploaded photography leads; controls recede. (2) One-of-one catalogue items stay accurate and visibly priced in MWK. (3) Editorial typography and large negative space replace decorative card chrome. (4) Every campaign message, image, featured product and merchandising band remains editable or selectable in admin.
- **Color philosophy:** Warm `#F7F4EF` off-white as the paper field, `#F3F1EC` as the quiet product surface, `#1A1A1A` for text, `#6B6B6B` for muted copy, and black for a slim announcement strip. Avoid gradients, heavy shadows and unnecessary rounded cards. Keep forest green to imagery/photography and the familiar WhatsApp affordance.
- **Layout paradigm:** Thin top announcement, then a restrained sticky navigation that overlays the campaign hero and gains an opaque paper/white surface while scrolling. Use a broad approximately 70vh image-led hero, followed by horizontally swipeable product rails with a partial next tile, a full-bleed editorial promotion, a second product rail, category discovery and an optional closing campaign image. Small centered uppercase section labels anchor the generous vertical rhythm.
- **Signature elements:** Tiny tracked uppercase labels; a large italic Fraunces editorial headline; hairline dividers and white pill CTAs that invert to black on hover/focus.
- **Interaction philosophy:** Product rails move one tile on arrow click and remain swipe/drag-friendly. Product tiles use an alternate uploaded image on hover when present, keep price and available sizes visible, and show unavailable sizes quietly. No unavailable action is presented as a real purchase control. The mobile layout keeps the announcement, collapses navigation, layers title over the hero, and shows roughly 1.2 product tiles per viewport.
- **Animation:** Restrained fades and small image changes only; no springy/bubble effects on the new homepage. Honor `prefers-reduced-motion` and preserve keyboard navigation and visible focus.
- **Typography system:** Outfit for tracked navigation, labels, prices and controls; Fraunces italic for campaign titles and section headlines; existing Next Font loading retained.
- **Brand essence:** A considered local edit of distinctive thrift and pre-owned finds for Lilongwe shoppers; personality: assured, curated, grounded.
- **Brand voice:** Short, specific and calm; examples: “The pieces worth finding.” / “A new rotation, selected in Lilongwe.” Avoid unsupported authenticity, stock, delivery or shipping claims.
- **Wordmark & logo:** Keep the existing BELLO$HXT / BY BRONGMAN wordmark in the current admin-provided logo if set, otherwise use a tracked typographic wordmark; do not generate a replacement logo.
- **Signature brand color:** Off-white paper is the distinctive site surface, with existing black wordmark contrast; green is reserved for photography/WhatsApp affordance.

## Implementation approach

1. Rework the home composition in `app/(store)/page.tsx` and `components/store/landing-stage.tsx` into the image-led campaign hero and admin-backed sections. Reuse active campaign images from Supabase Storage and actual product images from `products`; do not bundle stock/product lookalikes. Preserve empty-state behavior when no products or usable images exist.
2. Add a responsive homepage product rail component and update the existing product tile treatment for photography-first presentation, alternate-angle image when supplied, compact MWK price, condition, and available size labels. Keep `ProductGrid` available for the shop/category/related-product routes.
3. Update `components/layout/store-chrome.tsx` and the home-specific header/menu treatment to use the slim announcement and tracked editorial navigation while retaining current route destinations, cart, responsive menu and WhatsApp controls. Do not create unsupported Stores, Loyalty, Client Portal or Our Story routes.
4. Extend existing admin edit surfaces instead of introducing an external CMS. `/admin/homepage` already edits uploaded slides; add a placement selector for Hero versus Closing campaign panels. `/admin/settings` already edits the promo image/copy and merchandising toggles; add validated announcement and homepage section labels/CTA fields. Products, category names, available sizes and prices remain edited in their existing admin forms.
5. Add an additive Supabase migration with safe defaults for the new storefront settings and a `homepage_slides` placement field. Preserve all existing rows; existing slides default to Hero. Apply this migration to the already-connected production project before the deployment relies on the fields. No seed, replacement or destructive data operation.
6. Update global storefront design tokens and ensure existing non-home store/admin flows still use their established checkout/admin behavior. Keep `public/manus-routes.json` unchanged unless a real route is added.
7. Run TypeScript/build and existing unit tests, perform code-level/HTTP checks, commit and push the intended change to GitHub `main`, then confirm Vercel’s production deployment reaches READY and the existing verified domain `https://belloshxtbybrongman.us.ci` still resolves to it.

## Project structure

- `app/(store)/page.tsx`: server-side homepage assembly from existing Supabase-backed store data.
- `components/store/landing-stage.tsx` and new homepage rail/campaign components: public hero, editorial campaigns and responsive merchandising interactions.
- `components/layout/store-chrome.tsx` and `components/layout/store-menu.tsx`: shared navigation, announcement, bag/cart access, mobile menu and footer.
- `components/products/store-product-card.tsx`: shared product presentation; retain grid API for product-list pages.
- `components/admin/homepage-manager.tsx` and `/admin/homepage`: upload/manage campaign images, copy, destinations and placements.
- `components/admin/settings-form.tsx`, `lib/validations/settings.ts`, `lib/actions/admin-catalog.ts`, `lib/catalog-types.ts`, `lib/storefront.ts`: validated editing, persistence and typed public/admin settings.
- `supabase/migrations`: one additive migration for the new fields and slide placement.
- `app/globals.css`: global color/interaction tokens and reduced-motion rules.

## Scope boundaries

Preserve the custom domain and GitHub/Vercel project; do not create a new project. Do not change checkout semantics, payment collection, WhatsApp message-sending behavior, admin authentication, order data, stock or customer records. Do not claim delivery is free or worldwide. The “Stores”, “Our Story”, “Loyalty & Rewards” and “Client Portal” items in the supplied example are omitted because the current application has no such destinations.