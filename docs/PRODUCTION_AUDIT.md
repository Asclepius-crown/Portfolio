# Production audit — Phase 8

Scope: full audit and targeted hardening of the existing portfolio. No rebuild,
no redesign, no new runtime dependency, JavaScript only.

Historical Phase 8 snapshot. The contact section below was superseded by the
contact email system — see `docs/superpowers/specs/2026-11-24-contact-email-design.md`
and `docs/DEPLOYMENT_GUIDE.md`.

## 1. UI audit

Findings and fixes:

- **Services**: the row arrow was explicitly placed in the same desktop grid cell
  as the title, creating a potential overlap, and implied a link destination that
  does not exist. Removed the arrow and simplified the grid to three real columns.
- **Footer**: the eyebrow duplicated section number `06` from Contact. Changed to
  `LET'S CONNECT`; the closing statement is now an `h2` instead of a `p` so the
  heading hierarchy is complete.
- **Preloader**: label read `AP / Portfolio` (typo). Corrected to `AR / Portfolio`;
  raised label contrast from `white/45` to `white/60`.
- **Form errors**: now use a dedicated `--error` token with adequate contrast in
  both themes instead of the muted text colour.

No sections were redesigned; spacing, typography and theme variables are unchanged.

## 2. Responsive audit

Headless Chrome DOM/computed-style checks against the production preview at
375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920 px, plus landscape 667x375,
844x390 and 932x430:

- zero horizontal overflow (document width equals viewport width minus scrollbar)
- zero clipped text nodes
- zero overlapping children in Services rows
- all seven anchors present (`#top`, `#about`, `#skills`, `#work`, `#services`,
  `#playground`, `#contact`)
- both 3D canvases inside their containers with WebGL contexts available
- no `href="#"` placeholders, no external link without `noopener`
- zero console exceptions

Touch-target sizes were raised: desktop nav links and the hero scroll link now
have a 44px minimum height. Remaining sub-40px elements are the visually hidden
skip link (by design), the 31px-wide logo, and two 39px-wide footer links — all
above the WCAG 2.5.8 24x24 minimum.

## 3. Performance

Baseline and final production bundles (raw bytes):

| File | Before | After | Delta |
| --- | ---: | ---: | ---: |
| main JS | 588,269 B | 588,633 B | +364 B |
| main CSS | 36,057 B | 36,219 B | +162 B |
| Lazy 3D vendor (`Lightformer`) | 974,491 B | 974,491 B | 0 |
| Lazy `Scene3D` chunk | 2,740 B | 2,975 B | +235 B |
| Lazy `PlaygroundScene` chunk | 2,523 B | 2,757 B | +234 B |
| Initial JS gzip | 192.12 kB | 192.29 kB | +0.17 kB |

**Honest result: the initial byte payload did not shrink.** The small increase is
the accessibility/SEO/runtime code added below. Investigation found no safe way
to remove a large dependency: React, GSAP, Framer Motion and Lenis are all used
above the fold, and the Three.js stack is already lazy-loaded. Manual chunking
was rejected because it only splits bytes without reducing them and adds requests.

Real runtime improvements made:

- both 3D canvases now pause continuous rendering when off-screen via
  `IntersectionObserver` (`frameloop="demand"` outside a 120px margin);
- Google Fonts CSS no longer blocks first paint (preload + non-blocking stylesheet
  with a `<noscript>` fallback);
- unused `@gsap/react` dependency removed from `package.json` and the lockfile.

## 4. Animations

- One `gsapSetup.js` registers ScrollTrigger once; Hero now imports that shared
  instance instead of a second raw `gsap` import.
- All section effects use `gsap.context()` with `ctx.revert()` cleanup; pointer
  listeners in InteractiveType and MagneticLinks are explicitly detached.
- `revealOnScroll()` uses `fromTo` + `clearProps`, avoiding inline opacity leftovers.
- `prefers-reduced-motion` skips GSAP timelines and pointer effects. Verified:
  0 hidden reveal elements and 0 leftover inline styles in reduced-motion mode.
- Lenis is destroyed and the GSAP ticker callback removed on unmount.
- Preloader locks body scroll only while active, runs once per browser session,
  and is skipped entirely for reduced motion. Verified with a fresh session:
  shown at 350 ms with `aria-valuenow`, gone afterwards, `sessionStorage` key set,
  body unlocked, absent on reload.

## 5. SEO

- Title, description, author and theme colour set; Open Graph and Twitter card
  metadata added.
- `favicon.svg` replaced with an AR monogram matching the site's branding.
- Canonical, `og:url`, `og:image` and `twitter:url` are generated only when
  `VITE_SITE_URL` is configured. Verified with a temporary value: all four tags,
  a sitemap `<loc>` and the `Sitemap` line in `robots.txt` appeared; with the value
  unset, no canonical URL is published and the sitemap is an empty placeholder.
- Semantic hierarchy: one `h1`, section `h2`s with `aria-labelledby`, footer `h2`.
- No raster images are used, so there are no missing `alt` attributes.

## 6. Accessibility

- Skip link now targets `#main` rather than the hero section.
- Mobile menu focuses its first link on open, traps Tab between the menu and its
  toggle, closes on Escape and restores focus to the toggle. Verified in the browser.
- InteractiveType's letter container now has `role="img"` plus a label instead of
  an `aria-label` on a generic span.
- Preloader progressbar exposes a live `aria-valuenow`.
- All form controls have labels, `aria-invalid`, error linkage and a live status region.
- Global `:focus-visible` outline plus per-control focus borders.

## 7. Security

- `npm audit` before and after: **0 vulnerabilities** (265 dependencies before,
  224 after removing the unused package, 233 after adding the contact email SDKs).
- No hardcoded credentials, API keys or SMTP data. `.env.example` documents
  public variables and empty server placeholders; `.gitignore` excludes all
  `.env` variants except the example.
- External links use `target="_blank" rel="noopener noreferrer"`.
- No `dangerouslySetInnerHTML` or unsafe HTML rendering.
- The form posts to the same-origin `/api/contact` function; secrets remain
  server-side by design.

## 8. Content and links

`github.com/Asclepius-crown` → 200, QWERTY demo → 200, QWERTY backend repo → 200.
LinkedIn → 999 (bot protection from CLI; not verifiable this way). All internal
anchors resolve; no fabricated project URLs were added.

## 9. Contact integration status

Superseded by the contact email system. The Phase 8 form had no configured
endpoint and honestly reported that delivery was pending; frontend validation,
duplicate prevention and state handling were re-verified then. A local mock
backend verified POST success/failure states; **no real email was delivered**.
The shipped system now posts to `/api/contact`, validates and rate-limits on the
server, and sends through Resend once the owner configures verified credentials.
See `docs/DEPLOYMENT_GUIDE.md` for the real-delivery test procedure.

## 10. Production build

`npm run build` and `npm run lint` both pass on the final code. Production preview
was used for all browser checks above, not the dev server. `npm audit` reports 0
vulnerabilities. No tests exist in `package.json`.

## 11. Known limitations

- Screenshots were captured at 375/768/1440 px (dark, light and reduced motion)
  but could not be visually inspected by the current model; visual confirmation
  is limited to DOM and computed-style evidence, not human-equivalent review.
- No real-device GPU testing; WebGL was confirmed available in headless Chrome.
- Email delivery remains pending a backend and a successful real-message test.
- Canonical/OG URLs remain unset until the deployed domain is provided.
