# Scroll patterns (asset-facing summary)

Use these with the GSAP, ScrollTrigger and Lenis setup already defined in `cinematic-web-animation`. Do not create a second animation provider. If the site already uses `motion` for entrance reveals, keep it for those and use GSAP only for pinning, scrubbing and parallax. Never animate the same element with both.

## Parallax plate
```ts
gsap.fromTo(img, { yPercent: -8, scale: 1.12 }, {
  yPercent: 8, ease: 'none',
  scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
});
```
Image wrapper: `overflow-hidden`; image `will-change: transform`.

## Mask reveal
```ts
gsap.fromTo(card, { clipPath: 'inset(12% 8% 12% 8% round 24px)' },
  { clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'power2.out',
    scrollTrigger: { trigger: card, start: 'top 85%', end: 'top 40%', scrub: true } });
```

## Pinned video scrub
```ts
video.pause();
video.addEventListener('loadedmetadata', () => {
  ScrollTrigger.create({ trigger: section, start: 'top top', end: '+=150%', pin: true, scrub: true,
    onUpdate: (s) => { video.currentTime = s.progress * video.duration; } });
});
```
Clip must be ingested with `--scrub`.

## Hover / scroll-over video card
Show the poster. On `pointerenter` and on tap, `video.play()`; on `pointerleave`, `video.pause(); video.currentTime = 0`. Use `preload="none"` until the card is near the viewport.

## Required for every pattern
- `@media (prefers-reduced-motion: reduce)`: render the poster, no scrub, no parallax.
- `<video muted playsInline loop>` with `poster`, MP4 and WebM sources.
- Set explicit width and height on media to keep CLS at 0.
- Call `ScrollTrigger.refresh()` after media loads.
