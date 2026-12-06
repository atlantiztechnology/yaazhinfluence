---
name: visual-quality-assurance
description: Verify live rendered pages, responsive layouts, asset loading, motion smoothness, and WCAG 2.1 AA compliance via browser tools and Playwright.
---

# Visual Quality Assurance

## Verification Checklist
- Verify all five public routes (`/`, `/about`, `/services`, `/work`, `/contact`) at mobile (`360x800`, `390x844`), tablet (`768x1024`), and desktop (`1280x800`, `1440x900`).
- Confirm zero horizontal overflow, zero console/page errors, zero failed asset requests, and single `<header>`, `<main>`, `<footer>` landmarks.
- Verify interactive controls, keyboard focus management, reduced-motion behavior, and `@axe-core/playwright` WCAG 2.1 A/AA checks.
- Confirm `creative-assets/manifest.json` accurately reflects only files that actually exist in `public/images/` and `public/videos/`.
