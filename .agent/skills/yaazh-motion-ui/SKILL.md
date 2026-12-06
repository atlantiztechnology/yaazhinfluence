---
name: yaazh-motion-ui
description: Redesign the Yaazh Influence Next.js site (/, /about, /services, /work, /contact) into a bold, animation-rich, premium UI without breaking the QA-verified behavior (single layout shell, reliable scroll reveals, reduced motion, WCAG AA, LCP/CLS, fail-closed inquiry API, creator privacy).
---

# Yaazh Motion UI

High-animation, orchestrated UI specification for Yaazh Influence across `/`, `/about`, `/services`, `/work`, and `/contact` (`lib/motion.ts`, `components/motion/*`, `app/template.tsx`, `docs/ui-motion-plan.md`). Preserves all QA invariants (single layout shell, `opacity: 1` scroll reveals, reduced motion, touch parity, `0` axe violations, `LCP <= 2500ms`, `CLS <= 0.1`, fail-closed inquiry API, creator privacy, and `24/24` Playwright suite).
