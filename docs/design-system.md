# Yaazh Influence — Editorial Design System

## 1. Creative Direction
**Editorial Precision for Higher-Education Marketing.**
Inspired by modern Swiss-editorial studio grids, high-contrast ink-on-ivory typography, architectural hairline rules, and cobalt structural accents. Every screen communicates direct accountability, clear campaign architecture, and verifiable reporting—without stock creator photos, fabricated metrics, or SaaS dashboard clutter.

## 2. Color Tokens & Contrast Verification
| Token | Hex | Usage | Contrast Check |
| :--- | :--- | :--- | :--- |
| `--bg-ivory` | `#F8F6F0` | Primary page canvas | Base canvas |
| `--bg-surface` | `#F1EDE3` | Secondary section bands, subtle cards | Base surface |
| `--bg-elevated` | `#FFFFFF` | Interactive cards, form container, expanded case drawer | Crisp elevated paper |
| `--ink` | `#111318` | Primary headlines, body copy, primary dark buttons | `16.9:1` on `#F8F6F0` (AAA) |
| `--ink-muted` | `#4A4F5A` | Supporting copy, metadata, captions, secondary labels | `7.5:1` on `#F8F6F0` (AAA) |
| `--cobalt` | `#2845F5` | Primary brand accent, active route indicator, key numbers, focus rings | `5.8:1` on `#F8F6F0` (AA), `6.4:1` with `#FFFFFF` text (AA+) |
| `--cobalt-hover` | `#1D36D1` | Hover/active state for cobalt CTAs | `7.9:1` with `#FFFFFF` text |
| `--cobalt-soft` | `#EAEEFE` | Subtle highlight surface, active filter background | `#111318` on `#EAEEFE` `15.1:1` |
| `--border-subtle` | `#E4E6EB` | Card borders, table/list rules | Structural divider |
| `--border-warm` | `#DDD8CE` | Architectural grid lines on ivory canvas | Structural divider |
| `--success` | `#146C43` | Form delivery confirmation | `5.9:1` on `#ECF7F1` |
| `--error` | `#B42318` | Inline validation & error alert | `6.1:1` on `#FEF3F2` |

## 3. Typography System
- **Display Font:** `Space Grotesk` (`--font-display`, weights 500, 600, 700) via `next/font/google`
- **Body Font:** `Manrope` (`--font-body`, weights 400, 500, 600, 700) via `next/font/google`
- **Fluid Scale (`clamp`):**
  - Hero Headline: `clamp(2.5rem, 6.2vw, 5.25rem)` / `line-height: 0.98` / `letter-spacing: -0.035em`
  - Page Headline: `clamp(2.25rem, 4.6vw, 4rem)` / `line-height: 1.04` / `letter-spacing: -0.03em`
  - Section H2: `clamp(1.625rem, 2.7vw, 2.5rem)` / `line-height: 1.12` / `letter-spacing: -0.025em`
  - Card H3: `clamp(1.25rem, 1.7vw, 1.5rem)` / `line-height: 1.24`
  - Body Lead: `clamp(1.0625rem, 1.25vw, 1.2rem)` / `line-height: 1.58`
  - Body Base: `1rem` (`16px`) / `line-height: 1.6`
  - Eyebrow / Index: `0.75rem` (`12px`) / uppercase / `letter-spacing: 0.1em` / `tabular-nums`
- **Rules:** `text-wrap: balance` on display headings, `tabular-nums` on step indices, timelines, and verified metric figures. Proper typographic punctuation (`…`, `“ ”`, `→`).

## 4. Layout Grid & Spacing
- **Container:** `max-width: 1360px`, horizontal padding `1.25rem` (`360px` mobile) → `2rem` (tablet) → `3rem` (desktop).
- **Grid:** 4-column grid on mobile (`< 768px`), 12-column editorial grid on desktop (`>= 1024px`) with `1.5rem`–`2rem` gutters and hairline `1px` section/cell borders.
- **Radii:** Restrained architectural radii (`4px` badges/tags, `8px` inputs/buttons, `12px` editorial cards).
- **Whitespace:** Generous vertical rhythm (`py-16 md:py-24 lg:py-28`), clear focal hierarchy, zero overlapping sticky obstruction.

## 5. Motion Choreography Tokens (`motion/react` + CSS)
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` (editorial settle, zero bounce)
- **Durations:**
  - Micro-controls (links, buttons, focus, filter pills): `180ms`–`240ms`
  - Cards & inline expansions: `360ms`–`500ms`
  - Hero 3-card Brief → Launch → Report pipeline sequence: `<= 850ms` total
- **Accessibility & Performance:**
  - Wrapped in `<MotionConfig reducedMotion="user">` + CSS `@media (prefers-reduced-motion: reduce)` fallbacks.
  - Hero `<h1>` and primary CTAs render at `opacity: 1` immediately (no hidden pre-hydration state, optimal LCP).
  - Animate `transform` and `opacity` only; reserve explicit aspect ratios/heights on visual containers (`CLS <= 0.1`).
  - Scroll reveals fire once (`viewport={{ once: true, amount: 0.2 }}`).
  - Zero perpetual looping animations, zero fake counting numbers, zero hover-only critical info.

## 6. Component & Privacy Rules
- **Five Public Routes Only:** `/`, `/about`, `/services`, `/work`, `/contact`.
- **Creator Privacy Allowlist:** No creator names, handles, faces, voices, links, profile images, or internal rates anywhere in HTML, client JS bundles, API responses, metadata, or media filenames.
- **Truthfulness:** Missing `[FOUNDER_NAME]`, `[EMAIL]`, `[WHATSAPP_NUMBER]`, `[SERVICE_REGION]`, `[APPROVED_CASE_STUDIES]` stay configurable via environment/typed config; unconfigured direct links or unapproved case studies are hidden or rendered as truthful empty states in production.
