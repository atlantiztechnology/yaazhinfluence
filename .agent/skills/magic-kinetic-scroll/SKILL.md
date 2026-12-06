---
name: magic-kinetic-scroll
description: Implement high-impact Magic UI, Motion for React, and GSAP ScrollTrigger choreography—kinetic text-changing heroes, BorderBeam frames, MagicCard spotlight bentos, velocity marquees, and scrubbed storytelling—with zero reduced-motion or WCAG regressions.
---

# Magic Kinetic Scroll Architecture

## Animation Stack & Boundaries
- **Library pairing:** Combine `gsap` + `@gsap/react` (`ScrollTrigger`) for scroll-scrubbed pinning/parallax/velocity ribbons, `motion/react` for shared `layoutId` pills, springs, and `AnimatePresence` content swaps, and Magic UI patterns (`BorderBeam`, `MagicCard`, `WordRotate`, `AnimatedBeam`).
- **Hydration rule:** Never swap DOM element tags (`<motion.div>` vs `<div>`) across SSR and client using `useReducedMotion()`. Keep identical markup and gate only animation values or CSS `motion-reduce:*`.
- **Single-DOM accessibility:** Never duplicate section headings or deliverables across responsive breakpoints; use one semantic DOM tree controlled cleanly with responsive CSS/flex classes.

## Signature Mechanics
1. **Kinetic Text-Changing Hero:** Cycle focus vertical titles/subtitles smoothly with `WordRotate` / `AnimatePresence` + clickable vertical pill selector (`Brands`, `Influencer Events`, `Product Drops`, `College Core`) so users actively trigger copy + media changes while `<h1>` remains `opacity: 1` from byte 0.
2. **MagicCard & BorderBeam Bento:** Subtle pointer-tracking radial cobalt/spark spotlight and animated luminance perimeter (`BorderBeam`) on featured showcase cards, flat under `prefers-reduced-motion` and touch.
3. **ScrollVelocityRibbon:** Dual opposing ticker tracks whose scroll speed responds cleanly to page scroll velocity (`useScroll` + `useVelocity` + `useSpring`).
4. **GSAP Scrub Theater & Pinned Tracks:** Use `gsap.context()` inside `useEffect` wrapped in `window.matchMedia("(prefers-reduced-motion: no-preference)")` and always revert on unmount so App Router navigation stays leak-free.
5. **Visual Contrast Guardrail:** Keep all animated text above 4.5:1 contrast at `scrollY = 0` (`axe-core` compliance) — never set body/display text below `#525D75` on light Chalk or `#B8C2D9` on Obsidian.
