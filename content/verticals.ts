import type { CampaignGoal } from "@/lib/validation/inquiry";

export type VerticalModeId = "brands" | "events" | "launches" | "colleges";

export interface VerticalModeSpec {
  id: VerticalModeId;
  index: string;
  label: string;
  badge: string;
  rotatingWord: string;
  headline: string;
  summary: string;
  whoItIsFor: string;
  highlights: readonly [string, string, string];
  governanceNote: string;
  ctaLabel: string;
  goalParam: CampaignGoal;
  preferredImageIds: readonly string[];
  preferredVideoIds: readonly string[];
}

export const VERTICAL_MODES: readonly VerticalModeSpec[] = [
  {
    id: "brands",
    index: "01",
    label: "Brand Collaborations",
    badge: "Regional & D2C Growth",
    rotatingWord: "brand collaborations",
    headline: "Creator-first brand collaborations built for regional resonance and scale",
    summary:
      "We bridge modern consumer labels, D2C startups, and regional audiences across Tamil Nadu and India—managing creator matchmaking, product seeding, dialect-authentic storytelling, and paid partnership approvals.",
    whoItIsFor: "D2C labels, FMCG, retail stores, lifestyle & apparel brands.",
    highlights: [
      "Audience-matched micro, macro, and regional creators in Tamil, English & pan-India feeds",
      "End-to-end barter seeding, paid collab commercials, script review, and ASCI disclosures",
      "Synchronized Reels & Shorts promotions with trackable UTM clicks and save-rate logs",
    ],
    governanceNote: "Line-by-line brand review before any collaboration publishes.",
    ctaLabel: "Scope Brand Collaborations",
    goalParam: "admissions",
    preferredImageIds: ["hero-creator-agency", "brand-product-shoot", "campaign-planning", "creative-team"],
    preferredVideoIds: ["video-hero-brand-studio", "video-brand-launch-reel", "video-social-campaign"],
  },
  {
    id: "events",
    index: "02",
    label: "Influencer & Live Events",
    badge: "Activations, Summits & Fests",
    rotatingWord: "influencer events",
    headline: "Turn store openings, creator summits, and festivals into phygital reach",
    summary:
      "From pre-event countdown waves to hosted creator walkthroughs, brand pop-ups, and cultural fests, we choreograph live attendance and same-week highlight reels without pulling your staff off execution.",
    whoItIsFor: "Event organizers, retail pop-ups, expos, concerts, and fest committees.",
    highlights: [
      "Pre-event hype waves timed cleanly around passes, RSVPs, and opening weekends",
      "On-ground creator hospitality, shot lists, arrival schedules, and venue guidelines",
      "Rapid edit turnaround on approved event reels with consolidated post-event logs",
    ],
    governanceNote: "Organized on-site protocols protect hosts, venues, and live guests.",
    ctaLabel: "Scope an Event Wave",
    goalParam: "events",
    preferredImageIds: ["influencer-event-stage", "live-activation-crowd", "college-event", "campus-filming"],
    preferredVideoIds: ["video-influencer-summit", "video-event-highlight", "video-hero-creation"],
  },
  {
    id: "launches",
    index: "03",
    label: "Product & Digital Promos",
    badge: "Tech, Apps & Unboxing",
    rotatingWord: "product promotions",
    headline: "Studio unboxings, feature walkthroughs, and digital drops driven by trust",
    summary:
      "Introduce mobile apps, SaaS tools, electronics, or seasonal lines through creators who film clean hands-on demos and clear explainers aligned strictly to verified product specifications.",
    whoItIsFor: "App founders, consumer tech releases, fintech/edtech, and seasonal campaigns.",
    highlights: [
      "Fact-checked creator scripts highlighting authentic product capabilities and offers",
      "Multi-format packaging spanning vertical 9:16 Reels, YouTube Shorts, and creator integrations",
      "Verified post-campaign report mapping reach, video views, and link clicks cleanly",
    ],
    governanceNote: "Strict spec accuracy ensures clean, compliant brand storytelling.",
    ctaLabel: "Scope a Product Launch",
    goalParam: "programs",
    preferredImageIds: ["brand-product-shoot", "hero-creator-agency", "campus-filming", "social-content"],
    preferredVideoIds: ["video-brand-launch-reel", "video-hero-brand-studio", "video-social-campaign"],
  },
  {
    id: "colleges",
    index: "04",
    label: "Colleges & Higher Ed",
    badge: "Core Pillar",
    rotatingWord: "college campuses",
    headline: "Admissions awareness, program launches, and campus culture — our founding core",
    summary:
      "Higher education remains our core founding vertical. We safeguard institutional credibility while helping universities and admissions directors reach prospective students and parents.",
    whoItIsFor: "Universities, engineering/arts colleges, B-schools, and campus symposiums.",
    highlights: [
      "Intake & counseling-window awareness campaigns tailored for families and applicants",
      "Campus fest coverage, new degree explainers, and day-in-the-life campus reels",
      "Signed institutional review gates with zero exaggerated or unverified claims",
    ],
    governanceNote: "Structured specifically for academic governance and family trust.",
    ctaLabel: "Scope a College Campaign",
    goalParam: "admissions",
    preferredImageIds: ["hero-campus", "admissions-counselling", "student-life", "engineering-lab"],
    preferredVideoIds: ["video-admissions-story", "video-campus-tour", "video-hero-campus-opening"],
  },
] as const;
