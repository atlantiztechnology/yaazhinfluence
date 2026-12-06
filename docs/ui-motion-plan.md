# Yaazh Influence — Motion UI Redesign Plan

## 1. Phase 0 Inventory (Recon)

| Asset / Layer | Current Files | Current Library / State |
| :--- | :--- | :--- |
| Dependencies | `package.json` | `next@16.5.0`, `react@19.3.1`, `motion@12.38.0`, `lucide-react@1.15.0`, `zod@4.3.6`, `@playwright/test`, `@axe-core/playwright`, `sharp` |
| Layout & Styling | `app/layout.tsx`, `app/globals.css` | `Space Grotesk` + `Manrope`, warm ivory `#F8F6F0`, ink `#111318`, cobalt `#2845F5`, single shell in `layout.tsx` |
| Motion Primitives | `components/motion/{MotionPrimitives,HeroPipeline,CinematicHeroBackdrop,MagneticLink,ServiceVideoPreview}.tsx` | `MotionProvider` (`reducedMotion="user"`), `EditorialReveal`, `StaggerGroup`, `HeroPipeline`, `CinematicHeroBackdrop`, `MagneticLink`, `ServiceVideoPreview` |
| Shell & Sections | `components/layout/{SiteHeader,SiteFooter}.tsx`, `components/sections/{WorkflowStrip,ServicesExplorer,WorkShowcase,InquiryForm}.tsx` | Static header, warm-ivory footer, boxed cards with repeated eyebrows |
| Public Routes | `app/{page,about/page,services/page,work/page,contact/page}.tsx` | Exact 5 routes, `force-dynamic`, `24/24` Playwright green |
| Generated Media | `creative-assets/manifest.json` | `31/31` generated (`20` WebP sets + `11` MP4 videos) |

## 2. Visual Direction (Revised Against Avoid List)

### Palette — Studio Chalk, Obsidian & Electric Creator Cobalt
| Token | Hex | Role |
| :--- | :--- | :--- |
| `--canvas` | `#F6F7FB` | Cool studio chalk base (replaces warm ivory/cream) |
| `--surface` | `#E9EDF7` | Cool mist structural bands |
| `--ink` | `#0A0E17` | Deep obsidian institutional anchor (`17.5:1` contrast) |
| `--muted` | `#464E63` | High-contrast slate copy (`7.8:1` contrast) |
| `--elevated` | `#FFFFFF` | Pure paper surfaces for high-contrast contrast panels |
| `--accent` | `#2440FF` | Electric Creator Cobalt — primary CTA & active motion highlight (`6.5:1` with white) |
| `--spark` | `#FF5436` | Creator recording dot / live indicator micro-accent only |
| `--border` | `#D7DFEE` | Crisp cool structural hairline |

### Typography
- **Display:** `Bricolage Grotesque` (`next/font/google`, variable weights `400..800`) — expressive kinetic letterforms, tight `-0.035em` display tracking, scroll/hover weight responsiveness.
- **Body:** `Plus Jakarta Sans` (`next/font/google`, weights `400, 500, 600, 700`) — crisp legibility at `16px+` with `tabular-nums`.

### Shape Language
- **Buttons & Filter Chips:** Full pills (`rounded-full`) with magnetic pull and fill sweep.
- **Media Plates & Video Containers:** Sharp architectural edges (`rounded-lg` with `clip-path` mask reveals) — no generic soft-shadow uniform boxes.
- **Feature / Dark Showcase Panels:** Deep Obsidian (`#0A0E17`) sculptural panels (`rounded-3xl`) contrasted against open hairline editorial rows.

### Anti-Cliché Review (What Changed After Reviewing the Avoid List)
1. Replaced warm ivory (`#F8F6F0`) with cool Studio Chalk (`#F6F7FB`) and Obsidian (`#0A0E17`) + Electric Cobalt (`#2440FF`) to break away from the cream/editorial cliché.
2. Stripped repeated ALL-CAPS tracked eyebrows and `01 / 02 / 03` numbering off non-sequential headings; retained step numbers strictly for the ordered `Brief → Plan → Launch → Report` delivery cadence.
3. Replaced uniform boxed cards on every section with mixed architectural rhythms: full-bleed dark video hero, continuous capability marquee, sticky editorial storytelling rail, pinned horizontal desktop service track, sharp clip-masked media plates, and floating-label progressive inquiry form.

## 3. Page Architecture & Signature Motion Map

### `/` — Home
```
[Header: hide-on-scroll-down, return-on-scroll-up, layoutId underline]
[ScrollProgress: 2px accent bar]
+-------------------------------------------------------------------------+
| FULL-BLEED CINEMATIC VIDEO HERO (5-clip loop + mobile MP4 + scrim)       |
|  Kinetic MaskText H1: "Connecting campuses with the next generation"    |
|  Magnetic Pill CTAs: [Explore Our Work ->]  [Discuss a Campaign]        |
|  Interactive HeroPipeline deck (3D hover tilt + click/key stage)        |
+-------------------------------------------------------------------------+
[MARQUEE: Institutional creator capabilities — zero creator names]
+-------------------------------------------------------------------------+
| SIGNATURE SCROLL-PINNED STORY: Brief -> Approval -> Launch              |
|  Sticky left manifesto + scrolling 3-stage editorial proof cards        |
+-------------------------------------------------------------------------+
| PARALLAX CAMPUS GALLERY (6 generated scenes w/ clip-path & video play)  |
+-------------------------------------------------------------------------+
| FEATURED WORK (truthful empty state or bento preview) + FINAL CTA       |
+-------------------------------------------------------------------------+
```
- **Signature Moment:** Masked line-by-line kinetic hero (`opacity: 1` immediately under reduced motion) over multi-clip campus video + scroll-pinned 3-stage Brief → Approval → Launch story (`PinnedStory` / `StickySplit`).

### `/services` — Services
- **Signature Moment:** Desktop **pinned horizontal track** (`PinnedTrack`) sweeping across the 4 service scopes (`Admissions Awareness`, `Campus Events`, `Program Launches`, `Campus Storytelling`) as the user scrolls — gracefully stacking into vertical cards on `< 1024px` touch viewports and `prefers-reduced-motion: reduce`.
- **Supporting Motion:** `What We Deliver`, `What We Measure`, and `Execution Preview` (poster + hover/tap MP4) remain visible without hover; Section 02 (`Clear approval gates before anything goes live`) features a scroll-drawn SVG step connector line and guaranteed `opacity: 1`.

### `/work` — Campaign Work
- **Signature Moment:** Filter pills with sliding `layoutId` pill highlight and `AnimatePresence` + `layout` shared-layout card reflow (`aria-live` maintained).
- **Supporting Motion:** Smooth CSS grid-row / Motion accordion expansion revealing `Our Role`, `Execution Summary`, and `Verified Reporting & Metric Definitions`; truthful empty state preserved in production defaults.

### `/contact` — Contact
- **Signature Moment:** Floating-label form with animated field focus glow and live **completion progress bar** tracking required fields as they validate.
- **Supporting Motion:** Self-drawing SVG checkmark on `200` mock success, single subtle horizontal shake on error (disabled under reduced motion), all inputs preserved, focus management + honeypot `website` + production-disabled fallback untouched.

### `/about` — About
- **Signature Moment:** **Scroll-driven word-by-word text highlight** (`ScrollHighlightText`) across the agency founder-led positioning statement.
- **Supporting Motion:** `clip-path` image mask reveal on `creative-team`, `TiltCard` pointer spotlight cards comparing `What the college handles` vs `What we manage`.
