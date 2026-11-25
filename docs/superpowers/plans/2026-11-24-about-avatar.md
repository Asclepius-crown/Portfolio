# About Avatar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the About SVG mascot with the owner's supplied full-body avatar, using subtle pointer-driven tilt and idle float.

**Architecture:** One focused component renders a `<picture>` inside a CSS float wrapper and a ref-driven tilt layer. Pointer input is normalised against the component wrapper, eased by a single `requestAnimationFrame` loop, and written directly to `style.transform`; reduced motion and coarse pointers skip tracking. About keeps its existing `data-about-visual` GSAP hook, and all other About content is untouched.

**Tech Stack:** React 19 refs, Vite, Tailwind v4 utilities, scoped CSS, inline SVG-free raster asset. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-24-about-avatar-design.md`

## Global Constraints

- Asset: `public/Amit Avater.png` is the source of truth; ship an optimized WebP derivative and keep the PNG as `<picture>` fallback.
- JavaScript only; no TypeScript; no new dependencies; no Three.js scene.
- Only the children of `data-about-visual` change; heading, paragraphs, info list, principles, layout and GSAP reveal stay intact.
- Tilt: `rotateY` at most ±3°, `rotateX` at most ±2°, translation at most ±4 px, `transform-origin: bottom center`, `perspective(900px)`.
- One rAF loop, no React state updates from pointer movement, all listeners and frames cleaned up.
- `prefers-reduced-motion: reduce` = no tilt, no float, no tracking; static centred image.
- Coarse pointers do not track; the image stays complete and scrollable.
- Both themes keep the avatar visible; no theme architecture changes.
- Delete the unused `InteractiveCharacter.jsx` and its scoped CSS.

## Review Focus

- WebP missing or unsupported: PNG fallback must render — pin with an img error/fallback check.
- Reduced motion toggled before load: no transform or animation may run — pin by emulating the media feature and asserting `none`.
- Pointer leaves or moves outside the viewport: tilt must settle at neutral — pin with a leave + 1.2 s assertion.
- Tilt at the wrapper edge: image must not overflow the About column — pin with `scrollWidth <= innerWidth` at 390/768/1440.
- Coarse pointer/touch: no tracking, no scroll blocking — pin by emulating a mobile device and asserting identity tilt after a tap-like pointer event.

---

### Task 1: Optimized asset and failing browser harness

**Files:**
- Create: `public/amit-avatar.webp`
- Create (temp, outside repo): `C:\Users\amitr\AppData\Local\Temp\opencode\verify-about-avatar.mjs`
- Keep: `public/Amit Avater.png`

**Interfaces:**
- Produces: `/amit-avatar.webp` at ~1000 px height with alpha, and harness selectors `[data-about-avatar]`, `[data-about-avatar-float]`, `[data-about-avatar-tilt]`.

- [ ] **Step 1: Convert the PNG to WebP at 1000 px height, quality 0.88, preserving alpha.** Run the existing preview server, load `/Amit%20Avater.png` in headless Chrome, draw it to a canvas at `round(1199 * 1000 / 1312)` × 1000, export `toDataURL('image/webp', 0.88)`, and write the decoded bytes to `public/amit-avatar.webp`.
- [ ] **Step 2: Verify the derivative.** Expect width 914, height 1000, `Format32bppArgb`-equivalent alpha present (min alpha 0, max ~255), content not blank, and file size ≤ 500 KB. If it exceeds 500 KB, retry at quality 0.82.
- [ ] **Step 3: Write the failing harness.** It builds and serves the app on port 4173, drives headless Chrome via CDP, scrolls `[data-about-avatar]` to viewport centre, and asserts:
  - the component sits inside `[data-about-visual]`, the About wrapper still has `aria-hidden="true"`;
  - the `<img>` is loaded (`complete && naturalWidth > 0`) with a `.webp` `currentSrc` and rendered size inside the wrapper;
  - four extreme pointer positions produce the correct signs for `m41`/`m42` and authored `rotateY`/`rotateX` values within ±3.01/±2.01;
  - pointer leave + 1.2 s returns authored rotations to < 0.2° and translations < 0.3 px;
  - `[data-about-avatar-float]` computed transform changes over 700 ms;
  - at 390/768/1440 px, `scrollWidth <= innerWidth + 1`;
  - light and dark themes keep the image visible (`opacity === 1`, non-zero rect);
  - with `prefers-reduced-motion: reduce`, a pointer move leaves the tilt at `none`/identity and the float animation name is `none`;
  - About GSAP reveal reaches opacity > 0.9, About copy still contains the heading, intro text, `DESIGN WITH PURPOSE` and `JUST A LITTLE CURIOUS.`;
  - no console exceptions.
- [ ] **Step 4: Run the harness to confirm RED** because `[data-about-avatar]` does not exist.

### Task 2: Component, integration and scoped styles

**Files:**
- Create: `src/components/about/AboutAvatar.jsx`
- Modify: `src/sections/About.jsx` (import + children of `data-about-visual`)
- Modify: `src/index.css` (remove old character CSS, add avatar CSS)
- Delete: `src/components/about/InteractiveCharacter.jsx`
- Test: `C:\Users\amitr\AppData\Local\Temp\opencode\verify-about-avatar.mjs`

**Interfaces:**
- Produces: default export `AboutAvatar({ src, fallbackSrc })`.
- Consumes: `/amit-avatar.webp`, `/Amit Avater.png` from Task 1.

- [ ] **Step 1: Implement `AboutAvatar`.** Render `<div ref={container} data-about-avatar aria-hidden="true" className="relative h-full w-full">`, a `.about-avatar-float` wrapper with `data-about-avatar-float`, a tilt layer with `data-about-avatar-tilt`, and `<picture><source srcSet={src} type="image/webp" /><img src={fallbackSrc} alt="" loading="lazy" decoding="async" draggable="false" className="h-full w-full object-contain" /></picture>`. In `useEffect`, return early under reduced motion; skip tracking when `(hover: hover) and (pointer: fine)` does not match. Listen on the container for `pointermove`/`pointerleave`, normalise to `[-1, 1]`, and run one rAF loop with `1 - Math.exp(-dt / 220)` lerp. Write `perspective(900px) rotateY(${x * 3}deg) rotateX(${-y * 2}deg) translate3d(${x * 4}px, ${y * 3}px, 0)` to the tilt ref. Clean up both listeners and the frame.
- [ ] **Step 2: Integrate in About.** Import `AboutAvatar`; keep the `data-about-visual` wrapper attributes/classes/GSAP hook; inside, use a full-height flex column with the avatar in a `min-h-0 flex-1` area and the existing `JUST A LITTLE CURIOUS.` caption below the image so it cannot overlap the shoes.
- [ ] **Step 3: Add scoped CSS and remove the old character CSS.** `.about-avatar-float { animation: about-avatar-float 6s ease-in-out infinite alternate; will-change: transform; }` with `translateY(-5px) scale(1.004)`. `[data-about-avatar-tilt] { transform-origin: bottom center; will-change: transform; }`. Final reduced-motion block sets `animation: none` on the float wrapper and `transform: none` on the tilt layer. Delete `[data-character]` rules and `.character-*` rules from `index.css`.
- [ ] **Step 4: Delete `src/components/about/InteractiveCharacter.jsx`** once no import remains.
- [ ] **Step 5: Build, serve and run the harness; expect 20/20-ish GREEN.** Fix any harness expectation that contradicts the design, then rerun.
- [ ] **Step 6: Run `npm run build` and `npm run lint`;** expect no errors or warnings.

### Task 3: Final scope check and review

**Files:** none (verification only).

- [ ] **Step 1:** Confirm only `About.jsx`, `src/index.css`, the new component/asset and the deleted old component changed; no other section file was touched.
- [ ] **Step 2:** Confirm no dependency or TypeScript file was added.
- [ ] **Step 3:** Dispatch one fresh whole-change review; fix Critical/Important findings and re-run the harness, build and lint.
