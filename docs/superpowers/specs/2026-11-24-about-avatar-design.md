# About avatar — design

## Intent

Replace the current interactive SVG mascot in the About visual with the owner's
supplied full-body avatar, keeping the same visual slot. The avatar should feel
alive through restrained pointer-follow and idle float, without pretending the
flat image is a rigged 3D model.

## Asset

`public/Amit Avater.png` — 1199×1312, 32-bit ARGB, transparent background,
1.7 MB. Content is a full-body stylized 3D-render-style avatar in a dark hoodie,
headphones, white tee, cargo pants and sneakers, with a baked violet glow and
floor ring.

Ship an optimized WebP derivative (~1000 px tall, quality ~0.88, alpha kept) and
keep the PNG as the `<picture>` fallback and source of truth.

## Goals

- Keep the About heading, copy, info list, principles, layout and GSAP reveal
  untouched; replace only the children of `data-about-visual`.
- Subtle pointer-driven 3D tilt pivoted at the feet, so the head travels most
  and the pose reads as a restrained follow.
- Gentle idle float; smooth easing; natural reset on pointer leave.
- Static, centred presentation under `prefers-reduced-motion`.
- No tracking on coarse pointers; idle float remains.
- Light and dark themes keep the avatar unchanged and legible.
- Lazy-load the image; no layout shift; no new dependencies.

## Non-goals / anti-goals

- No true pupil tracking, blink, or articulated head turn. The asset is a single
  flattened render, and painted-on eyes or eyelids would look fake.
- No new Three.js scene, no external image, no rigged GLB (none is available).
- No changes to other sections, theme architecture, or dependencies.
- No fake loading state or placeholder masquerading as the character.

## Approaches considered

1. **DOM image + CSS/refs motion (chosen).** Lightest, uses the supplied asset,
   crisp at every size, existing patterns.
2. **Textured plane in R3F.** Same flat-image result with a Canvas, extra bundle
   and render cost; no rig, so not justified.
3. **Rigged GLB.** Would enable real eyes/head/blink, but no suitable model is
   available and the supplied avatar is a PNG.
4. **AI-generated blink frames.** Rejected: identity/alignment drift and an
   uncanny crossfade.

## Implementation

- New `src/components/about/AboutAvatar.jsx` renders a float wrapper, a tilt
  layer, and a `<picture>` with the WebP plus PNG fallback.
- Pointer position is normalised against the wrapper to `[-1, 1]`, clamped, then
  eased by one `requestAnimationFrame` loop using delta-time lerp. The tilt layer
  gets `perspective(900px) rotateY(±3°) rotateX(∓2°) translate3d(±4px, ±3px, 0)`
  with `transform-origin: bottom center`; styles are written through a ref, not
  React state.
- `pointerleave` eases targets back to zero. Listeners and frame are cleaned up
  on unmount. Coarse pointers skip tracking.
- Float is a small CSS keyframe animation on the outer wrapper; reduced motion
  disables it and the effect exits before starting the loop.
- `src/sections/About.jsx` renders the component in place of the SVG mascot and
  keeps the `data-about-visual` wrapper, caption and GSAP hook.
- Delete the now-unused `InteractiveCharacter.jsx` and its scoped CSS.
- Scoped avatar CSS goes at the end of `src/index.css`.

## Testing

`npm run build`, `npm run lint`, and a CDP harness covering: asset loads with
natural size; four pointer directions tilt/translate with correct signs and
bounded angles; neutral reset on leave; float changes over time; reduced-motion
static state; light/dark theme presentation; no horizontal overflow at 390, 768
and 1440 px; existing GSAP reveal; About copy unchanged; no console exceptions.

## Known limitation

The head-follow is an optical effect on a flat image. Real eye tracking and
blinking require a rigged GLB with eye bones and blink morphs.
