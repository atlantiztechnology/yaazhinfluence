---
name: cinematic-web-animation
description: Build responsive full-screen or editorial hero motion, scroll choreography, magnetic CTAs, and reduced-motion-safe transitions.
---

# Cinematic Web Animation

## Motion Standards
- Inspect the installed stack (`motion/react` + optional `gsap` / `@gsap/react` / `lenis` if justified) and ensure animations never conflict with Next.js App Router transitions or accessibility.
- Hero `<h1>` and primary CTAs must be immediately readable (`opacity: 1`) on first paint.
- Support seamless looping video hero with poster image fallback when `public/videos/hero-*.mp4` or `public/images/hero-campus.webp` exist, and graceful editorial canvas fallback when assets are still pending.
- Provide tactile magnetic/editorial CTA micro-interactions (`180-240ms`), restrained scroll reveals (`amount: "some"`, `once: true`), and smooth accessible filter/expansion transitions.
- Respect `prefers-reduced-motion: reduce` everywhere: pause/hide autoplay hero video or serve a crisp static poster/editorial frame when reduced motion is preferred, and disable parallax/scroll-scrubbing.
