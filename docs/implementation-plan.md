# Yaazh Influence — Implementation Plan & Ownership Contract

## 1. Phase 0 Findings
- **Runtime:** Node `v26.13.1`, npm `11.20.0`, `skills` CLI `1.10.0`.
- **Skills Installed:** `vercel-labs/agent-skills` (`web-design-guidelines`, `vercel-react-best-practices`, `vercel-composition-patterns`) plus local `.agents/skills/` (`project-orchestrator`, `creative-motion`, `visual-qa`).
- **Skills Unavailable Note:** `anthropics/skills` (`frontend-design`, `webapp-testing`) could not be cloned because `git` is not installed in the system `PATH`. Proceeding with equivalent local guidance from `MASTER_PROMPT.md`, `web-design-guidelines`, `creative-motion`, and Playwright + axe-core verification.
- **Browser Tools:** Native Antigravity `browser` subagent + local `@playwright/test` and `@axe-core/playwright` against localhost.

## 2. Architecture & Disjoint Agent Ownership
Because `git` is unavailable for worktrees, the Lead Orchestrator enforces strict **disjoint file ownership** across the three specialist subagents:

### Lead Orchestrator (Current Agent)
- Owns: `package.json`, `next.config.*`, `tsconfig.json`, `app/layout.tsx`, `app/globals.css`, `.env.example`, `README.md`, `docs/design-system.md`, `docs/implementation-plan.md`, final integration and build/test gate.

### Subagent 1: `fullstack-engineer`
- Owns:
  - `content/brand.ts` (configurable agency/founder/contact settings; strict server/public split, never invents missing inputs)
  - `content/services.ts` (typed 4 core service tracks + approvals/reporting timeline)
  - `content/campaigns.ts` (strict public allowlist type, verified-only filter, local-preview-only flag gated off in production)
  - `lib/validation/inquiry.ts` (Zod schema, field length caps, honeypot, sanitization)
  - `lib/rate-limit/index.ts` (Upstash Redis REST distributed rate limiter adapter + explicit local-test fallback; fail-closed in production if unconfigured)
  - `lib/email/index.ts` (Resend server-only email adapter + explicit `LOCAL_TEST_MODE` mock transport; zero logged inquiry payloads; fail-closed in production if unconfigured)
  - `lib/privacy/allowlist.ts` (runtime/test guard verifying no creator identifiers or demo records leak into production outputs)
  - `app/api/inquiry/route.ts` (POST handler with schema validation, honeypot, rate limit, safe reply-to, sanitized errors, plus GET capability check or server helper)
  - `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx`
  - `tests/unit/*.test.ts` (Node native test runner `node --test` or Vitest/tsx unit tests covering validation, allowlist privacy, rate-limit fail-closed, mock email delivery)

### Subagent 2: `ui-motion`
- Owns:
  - `components/motion/MotionPrimitives.tsx` (MotionConfig wrapper, editorial reveal, stagger, reduced-motion fallbacks)
  - `components/motion/HeroPipeline.tsx` (Brief → Launch → Report 3-card interactive editorial pipeline with immediate text visibility & `<= 850ms` settle)
  - `components/layout/SiteHeader.tsx` (skip link, active route state, accessible mobile drawer with Escape & focus restoration)
  - `components/layout/SiteFooter.tsx` (exact 5 routes, configured direct contact only, privacy notice anchor)
  - `components/sections/WorkflowStrip.tsx` (Brief → Plan → Launch → Report 4-step editorial strip)
  - `components/sections/WorkShowcase.tsx` (filterable case study grid, `aria-live` filter announcements, layout reflow, accessible inline expansion, truthful empty state when `campaigns.length === 0`, abstract SVG campaign architecture visuals)
  - `components/sections/ServicesExplorer.tsx` (4 differentiated editorial sections with touch/focus/hover deliverable previews + approvals timeline)
  - `components/sections/InquiryForm.tsx` (accessible form, honeypot, consent checkbox, inline privacy notice, loading/success/error states, focus management, disabled fallback if server inquiry is unconfigured)
  - `app/page.tsx`, `app/about/page.tsx`, `app/services/page.tsx`, `app/work/page.tsx`, `app/contact/page.tsx`

### Subagent 3: `visual-qa`
- Owns:
  - `tests/e2e/site.spec.ts` (Playwright + `@axe-core/playwright` full suite across 5 routes, viewports `360x800`, `390x844`, `768x1024`, `1280x800`, `1440x900`, keyboard nav, mobile menu Escape & focus restore, reduced motion, work filters & inline expansion, contact form validation/mock success/mock error/honeypot spam, zero console/network errors, zero horizontal overflow)
  - `playwright.config.ts`
  - `docs/qa-report.md` and QA screenshots in `tests/e2e/screenshots/` (kept outside `public/`).

## 3. Shared Data Contracts
- `BrandConfig`: `{ agencyName: string; founderName: string | null; contactEmail: string | null; whatsappUrl: string | null; serviceRegion: string | null; inquiryConfigured: boolean }`
- `CampaignCaseStudy`: `{ id: string; slug: string; campaignType: 'admissions' | 'events' | 'programs' | 'storytelling'; campaignTypeLabel: string; approvedTitle: string; clientLabel: string; objective: string; agencyRole: string; executionSummary: string; visualVariant: 'grid' | 'timeline' | 'funnel' | 'editorial'; approvedMedia?: { src: string; alt: string; width: number; height: number } | null; metrics: Array<{ label: string; value: string; definition: string; period: string }>; approved: boolean; isDemoPreview?: boolean }`
- `InquiryPayload`: `{ name: string; college: string; workEmail: string; campaignGoal: 'admissions' | 'events' | 'programs' | 'storytelling' | 'other'; message: string; phone?: string; timeline?: string; budgetRange?: string; consent: true; website?: string /* honeypot */ }`
