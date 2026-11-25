# Interactive About character — design

## Intent

Replace only the abstract AR visual in the About section with an original,
premium SVG mascot. It should feel like a deliberate part of a high-end
developer portfolio: friendly and futuristic, never cartoonish. The most
important behaviour is that both pupils follow the pointer smoothly and stay
inside their eyes.

## Goals

- Distinctive rounded head, expressive eyes, small nose, minimal mouth, subtle details.
- Electric violet `#8B5CF6` as a consistent signature accent in both themes, used sparingly on a head detail and eye highlights.
- Everything else uses `--text`, `--muted`, `--line` (and `--bg`) so the identity survives theme flips.
- Smooth pupil tracking, ±5° head follow, idle float, occasional blink, natural rest.
- Correct reduced-motion and touch behaviour; no new dependencies.

## Non-goals / anti-goals

- No redesign of About: heading, three paragraphs, info list, principles, layout and GSAP reveals stay untouched.
- No changes to any other section, the theme system, dependencies or global styles beyond removing the now-dead `.text-outline` helper.
- No Three.js/R3F, no external image, no emoji, no new package.

## Constraints

- JavaScript only; React 19 refs; inline SVG + scoped CSS.
- One rAF loop; zero React state updates from pointer movement.
- `aria-hidden="true"`; decorative only; no focusable elements.
- Reduced motion must disable tracking, float, blink and spring; static centred pupils.
- Touch/coarse pointers get a static-or-idle presentation without blocking scroll.

## Approaches

1. **Inline SVG + refs + one rAF (chosen).** Smallest complete implementation, no bundle growth, full control of pupil clamping and easing.
2. **Three.js / R3F** — rejected: existing 3D chunk is already ~974 kB and the brief forbids unnecessary 3D loading.
3. **CSS-only keyframes** — rejected: cannot track the pointer or clamp pupils.

## Decided implementation

- New `src/components/about/InteractiveCharacter.jsx`: a self-contained SVG with a soft-gradient rounded head, two layered eyes (white/dark sclera, iris, pupil, violet catchlight), small nose, minimal mouth, and a violet head module.
- Refs on the container, both pupil groups and the head group. Pointer position is normalised to `[-1, 1]` relative to the container; pupil offset is clamped to a small maximum so pupils never cross the eye edge.
- One rAF loop lerps current values toward targets (eyes faster than head), applies `translate`/`rotate` transforms directly to DOM nodes, and adds a low-amplitude float. No `setState` in the loop.
- Pointer listeners on the container: `pointermove` updates targets, `pointerleave` resets them to centre. A coarse-pointer media query disables tracking; `prefers-reduced-motion` disables the loop entirely and renders a static neutral face.
- Blinking uses a self-rescheduling timer that briefly animates eyelid scale via ref; it is cleared on unmount. Timer is skipped under reduced motion.
- In `src/sections/About.jsx` only the six decorative children of the existing `data-about-visual` wrapper are replaced with `<InteractiveCharacter />`; the wrapper's attributes, classes and GSAP hook stay unchanged. A small "JUST A LITTLE CURIOUS." caption sits inside that wrapper.
- Scoped CSS for the character goes at the end of `src/index.css`, including a final reduced-motion override that beats base rules. `.text-outline` is removed because the AR mark was its only user.

## Testing

Run `npm run build` and `npm run lint`. Verify in a headless browser: pupil movement in all four directions with clamped bounds, return to centre on pointer leave, head rotation within ±5°, blink and float, light and dark themes, mobile/tablet/desktop widths with no horizontal overflow, reduced-motion static state, unchanged About GSAP reveal, and no changes to other sections.
