# BELLO$HXT Light-Blue Storefront Refresh — ToDo

## 1. Add the light-mode Ghost Fibers storefront background

- [x] Add the official React Bits Ghost Fibers component and CSS to the existing app, using the supplied source, preserving its shader/props/defaults and the class name `ghost-fibers-container${className ? ` ${className}` : ''}`. Use the user-specified light-mode settings: `glowColor="#5EB4E8"`, `lineColor="#FFFFFF"`, `secondaryColor="#2F7FBE"`, `gradient="along"`, `layers={3}`, `waves={1}`, `twist={1.2}`, `threads={72}`, `volume={0.7}`, `spread={1}`, `fiberStyle="dots"`, `depthOfField={0.85}`, `hoverEffect="focus"`, `intro={true}`, `mouseInteraction={true}`, `lightMode={true}`, `glow={0.45}`, `brightness={0.85}`, `vignette={0.12}`, `particles={0.3}`, `sparkle={0.35}`, and `grain={0.04}`.
- [x] Render exactly one canvas, fixed to the viewport behind storefront content, with `pointer-events: none`; do not cover or tint hero/product photographs. Pause autoplay and Ghost Fibers for users with `prefers-reduced-motion: reduce`.

## 2. Apply the light-blue and white visual system

- [x] Use `#FFFFFF`, `#E8F4FC`, and `#F4FAFE` for page/content surfaces; use `#3D8FD4` for accents/buttons, `#16324A` for text, `#5C7A90` for muted text and `#D3E6F4` for 1px borders. Do not use beige, black bars or heavy shadows.
- [x] The header is a sticky white bar with a light-blue lower border and about 92% opacity; it stays solid on scroll. The footer is white/light blue above the fiber background.
- [x] Preserve the existing BELLO$HXT by Brongman identity and use the existing Outfit/Fraunces fonts: geometric sans for interface type, light italic serif for hero titles.
- [x] Keep the prompt's intended navigation where real functionality exists: Shop, New Arrivals, search and bag work; only link to existing categories/routes. Do not imply unsupported Stores, Our Story, Loyalty or customer Account functionality.

## 3. Upgrade the campaign hero carousel

- [x] Use active, admin-managed campaign slides and shop-uploaded photos only. Render at least three slides when the shop has at least three; do not invent photos, collaboration identities or capsule names. When fewer active slides exist, show the available real slides and retain the existing fallback.
- [x] The full-width hero is approximately 70vh; one photo appears per slide, with photography shown without fiber tint. Slides advance every 5 seconds, pause on hover, provide previous/next arrows and slide dots, show a thin blue active-slide progress bar, and crossfade in approximately 600ms.
- [x] Place copy in a white card rather than over clothing. The existing Homepage campaigns manager remains the source of slide title/subtitle/link; do not hard-code “The Legacy Capsule”, “Collaboration edit” or “Creator’s Club Vol 3” unless the shop owner enters that copy.
- [x] Respect reduced-motion preferences by stopping autoplay and passing a paused state to Ghost Fibers; the user can still change hero slides with controls.

## 4. Present two responsive product rows and the editorial image

- [x] Show two product rows under the hero, titled from existing admin-backed copy or truthful defaults. Keep the existing admin-backed promo/editorial photograph between the rows with its editable title, credit/eyebrow and CTA where configured.
- [x] Each swipeable product row shows four full cards plus a peek on desktop, three cards on tablet, and one plus a peek on mobile. Arrow buttons advance exactly one card; touch/trackpad scrolling remains available.
- [x] Cards use actual BELLO$HXT products, images, names, stock and sizes. Product prices remain in MWK; do not convert to AUD without an owner-approved exchange rate. Never fabricate sizes or inventory.
- [x] Product photos sit on a light-blue field and remain fully visible without cutting off necks, hems or logos. Show the existing `NEW` label, real name, current price, available sizes, and an alternate uploaded image on hover when one exists without layout shift.

## 5. Add truthful recommendations and product quick view

- [x] “You may also like” presents up to six unique active catalogue items not duplicated from the two homepage rows. Recommendations are based only on existing category, color, merchandising or purchase metadata. Do not invent capsule membership, “often bought together” claims or product identities. Do not repeat products merely to reach six when fewer unique eligible items exist.
- [x] Each recommendation shows a fully visible image, name, MWK price, one short metadata-grounded reason, and an Add to bag text action. Products with required variants prompt the shopper to choose from their real available options before adding.
- [x] Opening quick view shows two or three actual uploaded images when available, current price, actual sizes/colors and stock-aware Add to bag. Show up to three genuinely related suggestions under “Complete the look” when catalogue data supports them; no fabricated relation or size.
- [x] Add-to-bag reuses the existing cart provider and its inventory validation; product detail links and checkout/WhatsApp behavior remain intact.

## 6. Preserve real Malawi store operations and admin control

- [x] Retain actual Supabase products, categories, admin-managed campaign images/copy, existing product/category routes, search, MWK pricing, variants and inventory checks, cart, checkout, order/WhatsApp handoff, privacy links and admin authentication.
- [x] Do not add a currency conversion, fake size chart, unverified store address/location, new customer account/loyalty path, free/worldwide-shipping claim, or unsupported account/loyalty/store route. Do not change customer, order, stock or payment data.
- [x] Existing admin homepage/settings fields continue to control hero copy, campaign slides, promo imagery, announcements and homepage rail labels; avoid a Supabase schema migration unless one is essential.

## 7. Push and verify the same production site

- [x] Run repository type checks, lint, tests and a production build; resolve confirmed issues. Have a read-only review trace the implementation against this plan and checklist.
  - Evidence: targeted ESLint on changed source, `npx tsc --noEmit`, all seven existing tests, and `npm run build` pass. Full-repository lint was also run; it still reports 14 pre-existing errors across cart, filters, soap-bubble and tests, plus two warnings. The modified source files pass targeted ESLint. The build emits the existing Next.js middleware deprecation warning.
- [x] Commit and push only the intended code/docs to the existing repository `ngwazikhave-dot/belloshxtbybrongmanx`, branch `main`, preserving any upstream changes. Do not force-push.
- [x] Confirm the existing Vercel production deployment reaches `READY` and `https://belloshxtbybrongman.us.ci` serves the upgraded site. Do not create a new Vercel project or change DNS/domain ownership.
  - Evidence at verification: the Vercel production deployment for the pushed `main` head was `READY`; `belloshxtbybrongman.us.ci` was verified on the same project and aliased to that deployment; a fresh HTTP/2 HEAD request returned `200`.
