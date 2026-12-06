# Yaazh Influence — Visual & Functional QA Report

**Audit Scope:** Five public routes (`/`, `/about`, `/services`, `/work`, `/contact`), inquiry API (`/api/inquiry`), metadata routes (`/sitemap.xml`, `/robots.txt`), responsive viewports (`360x800`, `390x844`, `768x1024`, `1280x800`, `1440x900`), touch parity, keyboard navigation, reduced motion, WCAG 2.1 A/AA (`@axe-core/playwright`), creator privacy & secrets hygiene, lab LCP/CLS telemetry, and production-default fail-closed verification.

---

## Executive Summary

- **Final E2E Suite (`npx playwright test`):** **30 / 30 Passed** (`0` failed, `0` skipped) under `LOCAL_TEST_MODE=true` / `ALLOW_DEMO_CASES=true` (`24` core QA specs + `6` motion, vertical-switcher & dark/light theme tests).
- **Static Checks & Unit Tests (`npx tsc --noEmit`, `npm run lint`, `npm run test:unit`, `npm run build`):** **`0` TypeScript errors**, **`0` ESLint errors**, **11 / 11 Unit Tests Passed**, Next.js `16.5.0` production build succeeded cleanly.
- **Chrome DevTools MCP Lighthouse Audit (`http://localhost:3000/`, desktop navigation):** **Accessibility `100`**, **Best Practices `100`**, **SEO `100`**, **Agentic Browsing `100`** (`56` passed, `0` failed).
- **Chrome DevTools MCP Performance Trace (`http://localhost:3000/`, cold cache reload):** **`LCP = 945 ms`** (TTFB `335 ms`, Load delay `32 ms`, Load duration `289 ms`, Render delay `289 ms`), **`CLS = 0.01`**.
- **Google Flow Media Manifest (`creative-assets/manifest.json`):** **`31 / 38` generated** on disk; `7` new brand/event prompts (`hero-creator-agency`, `influencer-event-stage`, `brand-product-shoot`, `live-activation-crowd`, `video-hero-brand-studio`, `video-influencer-summit`, `video-brand-launch-reel`) are queued pending Google Flow authentication (`https://flow.google.com/` redirected to `accounts.google.com`).
- **Accessibility (`@axe-core/playwright`):** **0 WCAG 2.1 A/AA violations** across all 5 routes (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`).
- **Playwright Lab Telemetry (`PerformanceObserver` at `1280x800`):**
  - `/`: `LCP = 452.0 ms` (target `<= 2500 ms`), `CLS = 0.0000` (target `<= 0.1`)
  - `/work`: `LCP = 220.0 ms` (target `<= 2500 ms`), `CLS = 0.0000` (target `<= 0.1`)
- **Live Server & Network Binding:** Running via `npx next start -H 0.0.0.0 -p 3000` (`http://localhost:3000` and Wi-Fi `http://10.159.230.39:3000`).

---

## Relaunch Visual & Functional Improvements Verified

| Area | Route(s) | Change & Verification | Status |
| :--- | :--- | :--- | :--- |
| **Unobstructed Hero Video** | `/` | Removed the `HeroPipeline` ("Single Point of Accountability") overlay card so the full-bleed looping hero video renders cleanly without modal obstruction (`tests/e2e/site.spec.ts` + live browser verification). | **Verified** |
| **Deep Obsidian Default & Theme Toggle** | All (`/`–`/contact`) | Replaced white-screen light default with Deep Obsidian (`#070B14`) default (`data-theme="dark"` in `app/layout.tsx`) plus persistent Dark/Light `ThemeToggle` in `SiteHeader` (`localStorage` key `yaazh-theme`, Playwright Test 30 passed, `0` axe violations). | **Verified** |
| **Multi-Vertical Agency Stage** | `/`, `/services`, `/work`, `/about`, `/contact` | Added `InteractiveVerticalStage` (`content/verticals.ts`) switching headline text, deliverables, and visual frames across Brand Collaborations, Influencer & Live Events, Product & Digital Promos, and Colleges Core without adding a 6th route (Playwright Test 29 passed). | **Verified** |
| **Descender Clipping Fix** | All (`MaskText`) | Added `pb-[0.08em]` to `components/motion/MotionPrimitives.tsx` line clip wrappers so lowercase descenders (`g`, `p`, `y`) never clip on mobile (`contact-390x844.png` visually verified). | **Verified** |
| **Hydration & Reduced Motion** | All | Eliminated React #418 reduced-motion tag mismatches across `MotionPrimitives`, `MagicPrimitives`, and `AnimatedWorkflowBeam` (Playwright Test 12 passed with `opacity: 1` at `domcontentloaded`). | **Verified** |

---

## Detailed Check Matrix (Latest Verification Pass)

### 1. Routing, Metadata & Error-Free Rendering
- **Status:** **Passed**
- All 5 routes (`/`, `/about`, `/services`, `/work`, `/contact`) return HTTP `200`, unique non-empty `<title>`, single non-empty `<h1>`, single `<header>`, single `<main>`, single `#main-content`, and single `<footer>`.
- Zero `console.error`, zero `pageerror`, and zero `>= 400` asset/document responses across all routes and viewports.
- `/sitemap.xml` returns HTTP `200` and lists the exact 5 public routes (`/`, `/about`, `/services`, `/work`, `/contact`).
- `/work/nonexistent` and `/creators` return HTTP `404`.
- `/robots.txt` returns `Disallow: /` when `ALLOW_DEMO_CASES=true` or `LOCAL_TEST_MODE=true`.

### 2. Responsive Viewport Sweep (5 Routes × 5 Viewports)
- **Status:** **Passed** (`scrollWidth <= innerWidth` on all 25 route/viewport combinations)

| Route | `360x800` | `390x844` | `768x1024` | `1280x800` | `1440x900` (Full-Page + Scroll Reveal) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | Passed | Passed | Passed | Passed | Passed (`0` hidden sections) |
| `/about` | Passed | Passed | Passed | Passed | Passed (`0` hidden sections) |
| `/services` | Passed | Passed | Passed | Passed | Passed (`0` hidden sections) |
| `/work` | Passed | Passed | Passed | Passed | Passed (`0` hidden sections) |
| `/contact` | Passed | Passed | Passed | Passed | Passed (`0` hidden sections) |

### 3. Touch Parity, Keyboard Navigation & Mobile Drawer
- **Status:** **Passed**
- **Touch parity (`/services` at `390x844`, `hasTouch: true`):** All 4 `What We Deliver`, `What We Measure`, and `Execution Preview` blocks are visible without hover; scrolling to `Clear approval gates before anything goes live` transitions its parent `<section>` to `opacity: 1`.
- **Skip link:** First `Tab` focuses `a.skip-link`; pressing `Enter` moves `document.activeElement` to `#main-content`.
- **Mobile drawer (`390x844`):** Toggle button opens `#mobile-nav-drawer` (`aria-expanded="true"`), exposes all 5 routes (`/`, `/about`, `/services`, `/work`, `/contact`), closes on `Escape` (`aria-expanded="false"`), and restores focus to the toggle button.

### 4. `/work` Filtering & Inline Expansion
- **Status:** **Passed**
- Clicking or pressing `Enter` on filter buttons updates `aria-pressed="true"`, filters the displayed cards (`4` → `1` for `Admissions Awareness`), and updates the `aria-live="polite"` announcement (`Showing 1 Admissions Awareness campaign.`).
- Clicking `View Campaign Details` toggles `aria-expanded="true"` and reveals `Our Role`, `Execution Summary`, and `Verified Reporting & Metric Definitions` inline while keeping the URL path on `/work` (no 6th route).

### 5. Reduced Motion (`prefers-reduced-motion: reduce`)
- **Status:** **Passed**
- Hero `<h1>` and primary CTAs (`Explore Our Work`, `Discuss a Campaign`) render immediately visible at `opacity: 1` on `domcontentloaded`.

### 6. `/contact` Inquiry Validation, Mock Delivery, Error Preservation & Honeypot
- **Status:** **Passed** (no real emails sent)
- **Empty/invalid submit:** Blocked client-side (zero `/api/inquiry` network requests), marks invalid fields (`aria-invalid="true"`), shows alert banner, and moves focus to `[name="name"]`.
- **Valid submit (`LOCAL_TEST_MODE=true`):** Returns HTTP `200`, displays `[role="status"]`, and moves focus to the status region.
- **Simulated provider error (`x-test-simulate-error: true`):** Returns HTTP `500`, displays `[role="alert"]` without stack traces, moves focus to the alert banner, and preserves all entered values (`name`, `college`, `workEmail`, `phone`, `timeline`, `budgetRange`, `message`, `consent`).
- **Honeypot (`website` populated):** Returns HTTP `400` (`Unable to process inquiry submission.`), rejects without delivery, and focuses `[role="alert"]`.

### 7. Accessibility (`@axe-core/playwright` WCAG 2.1 A/AA)
- **Status:** **Passed** (`0` violations on `/`, `/about`, `/services`, `/work`, and `/contact` under tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`).

### 8. Creator Privacy & Secrets Hygiene Sweep
- **Status:** **Passed**
- Verified across all 5 routes: zero `@handle` patterns in visible text, zero creator social profile URLs (`instagram.com/`, `youtube.com/@`, `tiktok.com/@`, `linkedin.com/in/`), zero creator PII/rate strings, and zero server secret identifiers (`RESEND_API_KEY`, `UPSTASH_REDIS_REST_TOKEN`, `INQUIRY_TO_EMAIL`, `re_*`) in HTML/scripts.

### 9. Fail-Closed Production Defaults
- **Status:** **Passed (`tests/unit/inquiry.test.ts` + Build)**
- `npm run test:unit` (all `11 / 11` passed) explicitly verifies fail-closed defaults when `LOCAL_TEST_MODE` / `ALLOW_DEMO_CASES` are unset: `GET /api/inquiry` / `POST /api/inquiry` fails closed with HTTP `503`, `campaigns` stays empty, rate limiter fails closed, email transport fails closed, and `sitemap` exposes the exact `5` routes.
- Live E2E Playwright run (`30 / 30` passed) executed with `LOCAL_TEST_MODE=true` and `ALLOW_DEMO_CASES=true` so form submission and `/work` preview cards can be tested interactively.

---

## Saved Screenshot Artifacts (`tests/e2e/screenshots/`)

- [home-390x844.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/home-390x844.png)
- [home-1280x800.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/home-1280x800.png)
- [home-1440x900.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/home-1440x900.png)
- [about-390x844.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/about-390x844.png)
- [about-1280x800.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/about-1280x800.png)
- [about-1440x900.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/about-1440x900.png)
- [services-390x844.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/services-390x844.png)
- [services-1280x800.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/services-1280x800.png)
- [services-1440x900.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/services-1440x900.png)
- [work-390x844.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/work-390x844.png)
- [work-1280x800.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/work-1280x800.png)
- [work-1440x900.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/work-1440x900.png)
- [work-prod-empty-1280x800.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/work-prod-empty-1280x800.png)
- [contact-390x844.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/contact-390x844.png)
- [contact-1280x800.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/contact-1280x800.png)
- [contact-1440x900.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/contact-1440x900.png)
- [contact-prod-disabled-1280x800.png](file:///c:/Users/mmrmt/projects/yaazhinfluence/tests/e2e/screenshots/contact-prod-disabled-1280x800.png)
