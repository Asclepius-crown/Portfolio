# Interactive About Character Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace only the abstract AR visual in About with an original pointer-tracking SVG mascot.

**Architecture:** A self-contained React component renders one inline SVG and drives pupil, head and eyelid DOM nodes from a single `requestAnimationFrame` lerp loop; pointer listeners on the wrapper set targets and reset them on leave. The About wrapper keeps its `data-about-visual` GSAP hook, and all styling is theme-token-based with `#8B5CF6` as the fixed accent.

**Tech Stack:** React 19 refs, inline SVG, Tailwind v4 utility classes, scoped CSS in `src/index.css`, GSAP (unchanged).

**Spec:** `docs/superpowers/specs/2026-11-24-interactive-character-design.md`

## Global Constraints

- JavaScript only; no TypeScript; no new dependencies; no Three.js.
- Accent is exactly `#8B5CF6`, used sparingly; remainder uses `--text`, `--muted`, `--line`, `--bg`.
- One rAF loop, zero React state updates from pointer events, cleanup of listeners/timers/frames.
- `aria-hidden="true"`; decorative; no focusable elements; reduced motion fully static.
- Touch/coarse pointers must not block scrolling.
- Only the six children of the `data-about-visual` wrapper may be replaced; every other About element and every other section stays byte-for-byte intact.

## Review Focus

- Pointer far outside the eye: pupils must clamp inside eye circles, never cross the boundary — pin with four extreme pointer positions and matrix-derived offsets below a fixed maximum.
- Pointer leaving the container: both pupils and head must return to neutral — pin with a `pointerleave` follow-up assertion.
- Reduced motion: tracking, float, blink and spring must all be off — pin by emulating `prefers-reduced-motion: reduce`, moving the pointer, and asserting identity transforms.
- Theme flip: mascot must stay legible with the same violet accent — pin by toggling `data-theme` and asserting SVG fills resolve to theme tokens plus a constant violet.
- Scope/overflow: no horizontal overflow at 390/768/1440 and no other section changed — pin with `scrollWidth <= innerWidth` checks and a targeted file review.

---

### Task 1: Character component, About integration and scoped styles

**Files:**
- Create: `src/components/about/InteractiveCharacter.jsx`
- Create (temp, outside repo): `verify-interactive-character.mjs`
- Modify: `src/sections/About.jsx` (only lines 126–135 content), `src/index.css`

**Interfaces:**
- Produces: default export `InteractiveCharacter` with no props; wrapper div with `data-character` attribute; SVG groups with `data-character-pupil`, `data-character-head`, `data-character-lid` attributes for verification.

- [ ] **Step 1: Write the failing browser harness** at `%TEMP%\opencode\verify-interactive-character.mjs`. Build + serve with `npm run preview -- --port 4173 --strictPort`; drive Chrome via CDP on port 9911 with an isolated profile. Assert: initial pupil/head transforms are identity; four extreme pointer positions inside the wrapper produce non-zero pupil offsets whose absolute values stay below 5px; head rotation derived from the matrix stays within ±5°; after pointer leaves the wrapper both pupils return to identity; upper/lower eyelid transforms change at least once over 8 seconds (blink); the head transform changes over 500 ms with no pointer (float); `document.documentElement.scrollWidth <= innerWidth` at 390/768/1440; toggling `data-theme` keeps the violet accent value constant; with `Emulation.setEmulatedMedia` `prefers-reduced-motion: reduce`, pupil/head transforms remain identity after pointer movement.

- [ ] **Step 2: Run the harness; expected RED** because the component and `data-character` nodes do not exist.

- [ ] **Step 3: Implement `src/components/about/InteractiveCharacter.jsx`**. Inline SVG: rounded head with soft gradient using theme tokens, eye sockets, iris, pupils, violet catchlights, small nose, minimal mouth, violet head module. Container div carries `data-character` and `aria-hidden="true"`. Refs target both pupil groups, head group and eyelids. `pointermove` normalises position relative to the container into `[-1, 1]`; `pointerleave` zeroes targets. A single rAF loop lerps eye values faster than head values, clamps pupil translation to a maximum inside the eye, applies `translate`/`rotate` via `style.transform`, and adds a low-amplitude float. Blink uses a self-rescheduling timeout that briefly scales the eyelids, skipped under reduced motion. Coarse-pointer media query disables tracking. Clean up all listeners, timer and frame on unmount.

- [ ] **Step 4: Replace the visual children in `src/sections/About.jsx`** with `<InteractiveCharacter />` plus the caption `JUST A LITTLE CURIOUS.`. Keep the wrapper's `data-about-visual`, `aria-hidden`, class list and the surrounding GSAP setup untouched.

- [ ] **Step 5: Add scoped CSS at the end of `src/index.css`** for caption/character presentation and a final reduced-motion override that zeroes character animations and transitions. Remove the now-unused `.text-outline` rule.

- [ ] **Step 6: Run the harness; expected GREEN** on every assertion.

---

### Task 2: Build, lint and final scope verification

**Files:** none (verification only).

**Interfaces:** Consumes: Task 1 component and integration.

- [ ] **Step 1:** Run `npm run build` and `npm run lint`; expected no errors or warnings.
- [ ] **Step 2:** Re-run the browser harness; expected all checks GREEN.
- [ ] **Step 3:** Confirm `[data-about-visual]` still receives its GSAP reveal (opacity reaches 1 after scroll) and that heading/paragraphs/info/principles text is unchanged.
- [ ] **Step 4:** Confirm no other section component file was written and no dependency was added.
