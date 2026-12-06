# Yaazh Influence — College Influencer Marketing Website

Production-ready five-page website for **Yaazh Influence**, a founder-led influencer marketing service for colleges and universities. Built with Next.js App Router, TypeScript, Tailwind CSS v4, Motion for React (`motion/react`), Zod, Resend, and Upstash Redis.

> **Truthfulness & Privacy Notice:** `Yaazh Influence` is configured as the provisional agency name. Founder identity, direct contact channels, service region, and approved public case studies are never invented—configure them via environment variables and explicit allowlisted content before launching to production.

---

## Routes

### Five Public Content Pages
1. `/` — Home (hero pipeline, services preview, verified work, 4-step workflow, CTA)
2. `/about` — Founder-led story, division of responsibilities, and delivery workflow
3. `/services` — Four structured campaign tracks (`Admissions Awareness`, `Campus Events`, `Program Launches`, `Campus Storytelling`) and approvals/reporting cadence
4. `/work` — Filterable campaign archive with accessible inline expansion (or truthful empty state when zero approved cases exist)
5. `/contact` — Institutional inquiry form, consent & privacy notice (`#privacy-notice`), and configured direct contact channels

### Infrastructure Endpoints (Non-Public Pages)
- `POST /api/inquiry` — Schema-validated, honeypot-protected, rate-limited server email dispatch
- `/sitemap.xml` — Lists only the five canonical public routes
- `/robots.txt` — Allows indexing in production; automatically disallows indexing when `ALLOW_DEMO_CASES=true` or `LOCAL_TEST_MODE=true`
- `/opengraph-image` — Editorial social share card (`1200x630`)

---

## Local Setup

### Prerequisites
- Node.js `>= 20` (verified on `v26.13.1`)
- npm `>= 10`

### Installation
```bash
npm install
npx playwright install chromium   # Required once for E2E tests
```

### Environment Variables
Copy `.env.example` to `.env.local` and configure only verified values:

```bash
cp .env.example .env.local
```

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site origin (e.g. `https://yaazhinfluence.com`) |
| `AGENCY_NAME` | Server → Public Props | Brand name (defaults to `Yaazh Influence`) |
| `FOUNDER_NAME` | Server → Public Props | Founder name (omit to use non-identifying phrasing) |
| `AGENCY_CONTACT_EMAIL` | Server → Public Props | Public agency inbox link (hidden if blank/invalid) |
| `AGENCY_WHATSAPP_NUMBER` | Server → Public Props | Official WhatsApp digits (hidden if blank) |
| `SERVICE_REGION` | Server → Public Props | Optional geographic focus label |
| `RESEND_API_KEY` | **Server-Only** | Resend API key for `POST /api/inquiry` |
| `INQUIRY_FROM_EMAIL` | **Server-Only** | Verified Resend sender address |
| `INQUIRY_TO_EMAIL` | **Server-Only** | Agency destination inbox |
| `UPSTASH_REDIS_REST_URL` | **Server-Only** | Upstash Redis REST endpoint (distributed rate limiting) |
| `UPSTASH_REDIS_REST_TOKEN` | **Server-Only** | Upstash Redis REST token |
| `LOCAL_TEST_MODE` | **Local Testing Only** | Enables mock email transport & in-memory rate limit (`false` in production) |
| `ALLOW_DEMO_CASES` | **Local Preview Only** | Enables `[LOCAL PREVIEW EXAMPLE]` sample cases on `/work` (`false` in production) |

> **Fail-Closed Behavior:** Never prefix server secrets with `NEXT_PUBLIC_`. When Resend or Upstash Redis credentials are missing (and `LOCAL_TEST_MODE` is not `true`), `POST /api/inquiry` fails closed with HTTP `503` and `/contact` disables form submission while showing configured direct contact channels only.

---

## Approved Asset & Case Study Workflow

1. Store approved, redacted visual assets in `public/approved-media/` with non-identifying filenames and stripped EXIF/metadata. Never include creator names, `@handles`, faces, voices, personal links, or internal rates.
2. Add signed-off case studies to `APPROVED_CASE_STUDIES` in `content/campaigns.ts` with `approved: true` and `isDemoPreview: false`.
3. `lib/privacy/allowlist.ts` enforces strict field allowlisting and rejects creator identifiers (`@handles`, creator social URLs, creator rate/contact tokens).
4. Never enable `ALLOW_DEMO_CASES=true` or `LOCAL_TEST_MODE=true` in production deployments.

---

## Google Flow Creative Assets Workflow

1. Prompts and target filenames are stored in `creative-assets/image-prompts.md` (20 image prompts), `creative-assets/video-prompts.md` (11 video prompts), and `creative-assets/manifest.json`.
2. Open [Google Flow](https://labs.google/fx/tools/flow), sign in manually, and create a project named `Yaazh Influence — Education Marketing`.
3. Prioritize Priority 1 homepage assets (`hero-campus.webp`, `hero-mobile.webp`, `hero-campus-opening.mp4` through `hero-loop-close.mp4`, and `hero-mobile.mp4`), inspect each output for realism and zero text/watermarks, and save approved files into `public/images/` and `public/videos/` using the exact filenames in `creative-assets/manifest.json`.
4. `lib/media/manifest.ts` automatically detects generated files on disk and activates the looping video hero (`CinematicHeroBackdrop`) with poster fallback and `prefers-reduced-motion` support—without marking pending assets as generated.

---

## Development, Testing & Release Checks

```bash
# Development server
npm run dev

# Static checks
npx tsc --noEmit
npm run lint

# Unit tests (Node native test runner)
npm run test:unit

# Production build
npm run build

# End-to-end & accessibility suite (Playwright + axe-core)
npm run test:e2e
```

---

## Vercel Deployment

1. Connect the repository to Vercel (Next.js App Router auto-detected).
2. Add all required **Server-Only** and **Public** environment variables in Vercel Project Settings (`RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, `INQUIRY_TO_EMAIL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_SITE_URL`, plus verified brand/contact variables).
3. Ensure `LOCAL_TEST_MODE` and `ALLOW_DEMO_CASES` are unset or `false`.
4. Verify `/work` empty state (or approved case studies), `/contact` live delivery, `/sitemap.xml`, and `/robots.txt` after deployment.

---

## Outstanding Business Inputs Needed Before Go-Live

- Verified `FOUNDER_NAME` (optional if keeping founder-led phrasing generic)
- Verified `AGENCY_CONTACT_EMAIL` and `AGENCY_WHATSAPP_NUMBER`
- Verified `SERVICE_REGION` (if targeting a specific state/region)
- Production `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, `INQUIRY_TO_EMAIL`, and `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`
- Institution-approved case studies (`APPROVED_CASE_STUDIES` in `content/campaigns.ts`) and redacted visuals (`public/approved-media/`), if publishing public portfolio entries at launch
