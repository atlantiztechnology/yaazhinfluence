---
name: scroll-ready-asset-direction
description: Defines how Flow images and videos must be prompted, inspected and sized so they look excellent and animate well on scroll (parallax, reveals, pinned video scrub, hover and scroll-over effects). Use when writing or revising any image or video prompt, judging a generated result, choosing aspect ratios and safe zones, or deciding which assets support which scroll effect. Covers the asset side only; GSAP, Lenis and component code live in cinematic-web-animation.
---

# Scroll-Ready Asset Direction

Brand and subject rules come from `education-creative-direction`. Animation code comes from `cinematic-web-animation`. This skill only decides what an asset must look like to animate well.

## Image requirements

| Use | Aspect | Notes |
|---|---|---|
| Hero plate | 16:9, generate wide | Keep the subject in the centre 60%. Leave calm negative space on one side for headline text. |
| Parallax layer | 3:2 or 16:9 | Compose with 15% spare edge. Layers move 5 to 10% on scroll, so edges must not hold faces or text. |
| Card / reveal | 4:5 or 1:1 | Subject fills frame, simple background, will be clip-path revealed. |
| Mobile hero | 9:16 | Generate separately. Do not crop the desktop image. |

Every image: one clear focal subject, soft depth separation (foreground, subject, background), consistent warm grade across the set, natural faces and hands, no text, logos or watermarks. Reject and regenerate on any distortion.

## Video requirements

- 5 to 8 s, 16:9, no audio needed.
- Slow, single camera move (push in, slow dolly, gentle pan). No whip pans, no cuts inside a clip.
- No text or logos in frame.
- Loop clips: last frame matches first frame composition. Check the poster before prompting the closer.
- Scroll-scrub clips: steady motion in one direction, one subject, ingest with `--scrub`.
- Target MP4 under 6 MB. If larger, shorten the clip rather than lowering quality below CRF 28.

## Which asset gets which effect

| Effect | Best asset |
|---|---|
| Parallax and slow zoom on scroll | Wide plates with spare edge |
| Clip-path / mask reveal | 4:5 and 1:1 card images |
| Pinned video scrubbed by scroll | One scrub-ready clip per section, max one per page |
| Scroll-over / hover-to-play | Video card with poster, plays on hover and on touch tap |
| Looping background | Loop clip with poster, muted, playsInline, autoplay |

Code patterns for each are in `references/scroll-patterns.md`.

## Inspection rubric (score each, regenerate on any fail)

1. Anatomy and faces clean at 100% zoom.
2. Looks like a real Indian or South Indian college setting, not generic stock.
3. Negative space present where the layout needs it.
4. Grade matches the rest of the set.
5. Nothing important at the outer 10% of the frame.
6. Videos: no flicker, no morphing, motion is slow and smooth.

Label generated fictional campuses as illustrative. Never imply a real institution unless the user supplied reference photos.
