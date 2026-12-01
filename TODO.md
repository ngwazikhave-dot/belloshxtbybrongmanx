# BELLO$HXT Editorial Storefront Refresh — ToDo

## 1. Replace the current homepage hero with a full-bleed editorial campaign

- [x] The homepage is desktop-first, full-bleed, editorial and quiet, with warm beige/off-white/black and forest green confined to photography; page field `#F7F4EF`, product tile surface `#F3F1EC`, text `#1A1A1A`, muted copy `#6B6B6B`, announcement strip `#111`.
- [x] Photography leads while UI remains thin and almost invisible: no heavy shadows, gradients, or rounded cards; vertical rhythm is generous; section labels are centered, small, uppercase, and approximately `.18em` letter-spaced.
- [x] The header overlays the hero transparently, is sticky, and changes to a solid white/paper surface on scroll. Keep functional Shop/category navigation, a working search entry, the bag/cart and mobile menu. Do not add unsupported Stores, Our Story, Loyalty & Rewards, Client Portal or wallet/payment capabilities.
- [x] The hero is a full-width studio/campaign image around `70vh`, with centered small pill/eyebrow, a large high-contrast italic headline and a white pill CTA. Use BELLO$HXT branding and only images supplied/uploaded by this shop; do not copy the other brands, monograms, creator identity, campaign names, or sample product claims from the visual reference.
- [x] On mobile, the announcement remains visible, navigation collapses to an accessible menu, the hero title overlays the image, and editorial campaign copy centers over the image.

## 2. Present actual catalogue products in horizontal editorial rails

- [x] Replace homepage product grids with horizontally swipeable rails, with a partial next tile visible (about `1.2` tiles on mobile), an arrow at the right edge that scrolls exactly one tile per click, and touch/trackpad scrolling.
- [x] Product tiles use actual admin-managed BELLO$HXT inventory and display the real product image/name/condition/current availability/price in MWK, plus available product sizes. Never use the reference's fabricated four products, celebrity, or AUD prices.
- [x] Display an unobtrusive `NEW` marker for the existing `is_new_arrival` field. Available sizes remain visible; unavailable sizes are lighter. Hovering a size underlines it. Hovering a tile swaps to a second uploaded product image when one exists, without a zoom jump; preserve a stable image crop when no alternate image exists.
- [x] Pill buttons invert to black fill/white text on hover/focus; each interactive control remains keyboard accessible and respects reduced motion.

## 3. Keep campaign imagery and homepage copy editable in admin

- [x] Existing hero slide image, alt text, title, subtitle, link, order and active state remain editable from `/admin/homepage`; add placement choices so admins can assign campaign slides to the hero or closing-banner role.
- [x] Existing promo banner remains editable in `/admin/settings`. Use it as the mid-page editorial feature rather than hard-coding the reference athlete, photographer, brand collaboration, or campaign copy.
- [x] Add admin settings for announcement visibility/text/link, hero eyebrow/CTA copy/link and the visible homepage section labels/headlines. The live homepage must render those saved values, not hard-code those text strings.
- [x] Existing product/category admin controls remain the source of homepage products, product names, photos, sizes, prices, category labels, merchandising flags and stock state.
- [x] Add an additive Supabase migration with safe defaults; existing settings and slides remain unchanged, and existing slides default to the hero role. Do not seed fictional products or overwrite existing store content.
- [x] Default announcement copy must be truthful for this shop's current quote-after-order delivery setting; do not show “Free Shipping Available Worldwide” unless the store owner later confirms it.

## 4. Preserve BELLO$HXT commerce, accessibility and local storefront behavior

- [x] Keep BELLO$HXT by Brongman naming, local Malawi catalogue and existing MWK prices; retain existing shop/category/product routes, inventory checks, cart behavior, order/WhatsApp handoff, privacy/footer and admin authentication.
- [x] The full responsive page keeps the announcement on mobile, a collapsed accessible menu, swipeable product rails, and centered editorial text on campaign imagery. Search should link to the existing functional shop query filter; do not imply a wallet or payment feature that is not implemented.
- [x] Do not change product/order/customer records, checkout semantics or WhatsApp messaging as part of the design deployment.

## 5. Push the tested refresh and verify the existing Vercel domain

- [x] Commit and push the approved code/migration/docs to the existing repository `ngwazikhave-dot/belloshxtbybrongmanx`, branch `main`, preserving any concurrent upstream commits.
- [x] The existing Vercel project redeploys from that same repository and the production deployment reaches `READY`.
- [x] Confirm the existing verified custom domain `https://belloshxtbybrongman.us.ci` remains attached and serves the new production deployment. Do not add a new Vercel project or change DNS/domain ownership.
