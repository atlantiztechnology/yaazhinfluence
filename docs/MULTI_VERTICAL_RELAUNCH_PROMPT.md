# YAAZH INFLUENCE — MULTI-VERTICAL INFLUENCER & KINETIC UI RELAUNCH PROMPT

## Role & Mandate
Act as lead creative director, senior full-stack Next.js engineer, and motion choreographer. Transform the Yaazh Influence portfolio from a college-only showcase into a **full-spectrum Creator & Influencer Marketing Agency** that serves **Brand Launches, Live & Influencer Events, Product/Tech & Lifestyle Campaigns**, while retaining **Higher Education & College Admissions as a core specialized pillar**.

## Core Requirements
1. **Multi-Vertical Positioning ("Generic Agency with College Core"):**
   - Lead on `/` with an agency-wide influencer marketing identity spanning Commercial Brands, Creator/Influencer Events & Live Activations, Product/Tech Launches, and Higher Education (Core Pillar).
   - Keep Higher Education prominent as the founding Core vertical without excluding non-college commercial brands, live creator summits, retail/D2C launches, or cultural events.
   - Maintain strict truthfulness: zero fabricated clients, creator rosters, `@handle`s, internal rates, or unverified reach/ROI promises.

2. **Exact 5-Route Structure + Interactive Text-Changing Showcase:**
   - Keep the exact five routes: `/`, `/about`, `/services`, `/work`, and `/contact`.
   - Build an interactive **Text-Changing Vertical Stage** on `/` and `/services` where headlines, deliverables, outcomes, and preview media dynamically morph and transition across:
     - **Brand Launches**
     - **Influencer & Live Events**
     - **Creator & Product Campaigns**
     - **Colleges & Universities (Core Pillar)**

3. **Next-Level Magic UI + GSAP Scroll-Driven UI Architecture:**
   - Upgrade from subtle card entrances to a high-impact modern agency experience powered by `gsap` (`ScrollTrigger`, `@gsap/react`), `motion/react`, `lenis`, and Magic UI signatures (`WordRotate`/`MorphingHeadline`, `BorderBeam`, `MagicCard` radial spotlight bento grids, interactive grid/particles depth, `ScrollVelocityRibbon`, pinned GSAP scrub theater, horizontal track glide, and animated `WorkflowBeam` node flows).
   - Maintain instant LCP visibility (`<h1>` and primary CTAs at `opacity: 1` immediately), zero hydration DOM swaps under `prefers-reduced-motion: reduce`, `0` `@axe-core/playwright` WCAG 2.1 A/AA violations, and touch parity without hover-only content.

4. **Google Flow Visual & Video Upgrade:**
   - Expand `creative-assets/image-prompts.md`, `video-prompts.md`, and `manifest.json` with new generic influencer studio, live influencer summit, brand product shoot, and urban launch activation media alongside existing campus assets.
   - Generate and ingest all new assets via Chrome DevTools MCP (`https://labs.google/fx/tools/flow`) and `node tools/assets.mjs ingest` / `merge` once authenticated.

5. **Release Gates:**
   - `npx tsc --noEmit`, `npm run lint`, `npm run test:unit`, `npm run build`, full `npx playwright test`, Chrome DevTools Lighthouse (`100` A11y/BP/SEO) & performance trace (`LCP <= 2500ms`, `CLS <= 0.1`), and production-default check (`LOCAL_TEST_MODE=false`, `ALLOW_DEMO_CASES=false`).
