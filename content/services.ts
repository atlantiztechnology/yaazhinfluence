export type ServiceTrackId =
  | "admissions"
  | "events"
  | "programs"
  | "storytelling";

export interface ServiceOffering {
  id: ServiceTrackId;
  index: string;
  title: string;
  verticalTag: string;
  subtitle: string;
  whoItIsFor: string;
  deliverables: string[];
  whatWeMeasure: string[];
  previewSummary: string;
  timelineWeeks: string;
}

export interface ApprovalMilestone {
  step: string;
  phase: "Brief" | "Plan" | "Launch" | "Report";
  collegeHandles: string;
  agencyManages: string;
  turnaround: string;
}

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    id: "admissions",
    index: "01",
    title: "Brand & Admissions Awareness",
    verticalTag: "Brands + College Core",
    subtitle: "Structured creator outreach aligned to growth calendars and admissions cycles.",
    whoItIsFor:
      "Consumer brands, commercial growth teams, and admissions directors planning high-trust regional or pan-India awareness drives.",
    deliverables: [
      "Campaign brief translation into clear creator talking points and verified brand or program facts",
      "Private creator shortlisting, contracting, and scheduling under one agency point of contact",
      "Mandatory pre-publish script, caption, and disclosure review prior to sign-off",
      "Post-campaign wrap-up report summarizing delivered assets and verified platform metrics",
    ],
    whatWeMeasure: [
      "Approved deliverable completion against campaign schedule",
      "Platform-reported impressions and video views across the launch window",
      "Saves, shares, and trackable UTM clicks to official landing or admissions pages",
    ],
    previewSummary:
      "Consistent, vetted storytelling approved line-by-line by your marketing or admissions leadership before anything publishes.",
    timelineWeeks: "3–5 weeks",
  },
  {
    id: "events",
    index: "02",
    title: "Influencer & Live Events",
    verticalTag: "Events & Activations",
    subtitle: "Pre-event visibility, on-ground creator coordination, and live recaps for summits, pop-ups, and fests.",
    whoItIsFor:
      "Brand event teams, creator summits, pop-up experiences, and college cultural/technical fest organizers.",
    deliverables: [
      "Pre-event announcement wave timed around registration, RSVP, and pass deadlines",
      "On-site coordination schedule, creator arrival briefing, and venue safety guidelines",
      "Fast review and approval workflow for live reels and event recaps before posting",
      "Consolidated coverage log linking all approved publications and platform metrics",
    ],
    whatWeMeasure: [
      "On-time pre-event countdown and post-event recap deliverable fulfillment",
      "Campaign-window reach and engagement recorded across participating platforms",
      "Tracked visits to official event registration, RSVP, or schedule URLs",
    ],
    previewSummary:
      "Synchronized on-ground creator coverage for brand activations, expos, and campus festivals without pulling your organizers off execution.",
    timelineWeeks: "2–4 weeks",
  },
  {
    id: "programs",
    index: "03",
    title: "Product & Program Launches",
    verticalTag: "Tech, SaaS & Degrees",
    subtitle: "Focused creator explainers built for new product drops, platforms, and flagship academic programs.",
    whoItIsFor:
      "Product marketing leads, startup founders, D2C teams, and university deans introducing new offerings.",
    deliverables: [
      "Launch positioning brief clarifying key capabilities, curriculum specs, or eligibility facts",
      "Targeted creator selection matched to authentic tech, consumer, or parent/student niches",
      "Accuracy verification across product claims, official dates, and mandatory disclosures",
      "Structured post-launch report comparing planned scope with verified audience response",
    ],
    whatWeMeasure: [
      "Message accuracy and 100% pre-publication compliance across deliverables",
      "Video completion and watch-time indicators where supported by platform exports",
      "Referral traffic directed cleanly to dedicated product or program overview pages",
    ],
    previewSummary:
      "Credible creator demos and explainers grounded in factual specifications rather than scripted hype.",
    timelineWeeks: "3–4 weeks",
  },
  {
    id: "storytelling",
    index: "04",
    title: "Creator & Campus Storytelling",
    verticalTag: "Always-On + Core",
    subtitle: "Ongoing studio, retail, lifestyle, and campus-culture narratives delivered reliably.",
    whoItIsFor:
      "Brand marketing teams and universities seeking steady, authentic video narratives across products, founders, studios, and campuses.",
    deliverables: [
      "Multi-part monthly or quarterly content calendar built around pillars and launches",
      "Production guidelines covering shoot permissions, studio privacy norms, and disclosure rules",
      "Single-point review queue for marketing or institutional teams prior to release",
      "Periodic reporting detailing published formats, saves, and recurring audience themes",
    ],
    whatWeMeasure: [
      "Publication cadence reliability across agreed storytelling themes",
      "Audience retention, saves, shares, and comment sentiment on published reels",
      "Cumulative tracked referrals to flagship brand stories or campus prospectus pages",
    ],
    previewSummary:
      "Grounded, continuous creator storytelling that builds real brand affinity across social feeds and institutional channels.",
    timelineWeeks: "4–6 weeks",
  },
];

export const APPROVAL_TIMELINE: ApprovalMilestone[] = [
  {
    step: "01",
    phase: "Brief",
    collegeHandles:
      "Share campaign goals, target dates, mandatory disclosures, and verified brand or program facts.",
    agencyManages:
      "Structure the campaign brief, define deliverable formats, and align on review checkpoints.",
    turnaround: "2–3 business days",
  },
  {
    step: "02",
    phase: "Plan",
    collegeHandles:
      "Review proposed creator angles, messaging guardrails, event access notes, and release calendar.",
    agencyManages:
      "Handle creator outreach, contracting, scheduling, and briefing without exposing your team to back-and-forth.",
    turnaround: "5–7 business days",
  },
  {
    step: "03",
    phase: "Launch",
    collegeHandles:
      "Sign off on final edited drafts, captions, and links before any creator asset goes live.",
    agencyManages:
      "Coordinate revisions, verify sponsorship disclosures, and oversee synchronized multi-vertical publishing.",
    turnaround: "Campaign window",
  },
  {
    step: "04",
    phase: "Report",
    collegeHandles:
      "Receive an executive summary ready for brand leadership or institutional stakeholders.",
    agencyManages:
      "Compile verified deliverable links, platform-reported metrics, and clear metric definitions.",
    turnaround: "5 business days post-campaign",
  },
];
