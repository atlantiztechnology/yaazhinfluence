import { filterApprovedCampaigns } from "../lib/privacy/allowlist";

export type CampaignType = "admissions" | "events" | "programs" | "storytelling";

export interface CampaignMetric {
  label: string;
  value: string;
  definition: string;
  period: string;
}

export interface CampaignCaseStudy {
  id: string;
  slug: string;
  campaignType: CampaignType;
  campaignTypeLabel: string;
  approvedTitle: string;
  clientLabel: string;
  objective: string;
  agencyRole: string;
  executionSummary: string;
  visualVariant: "brief-flow" | "campus-pulse" | "launch-arc" | "story-frames";
  approvedMedia: { src: string; alt: string; width: number; height: number } | null;
  metrics: CampaignMetric[];
  approved: boolean;
  isDemoPreview?: boolean;
}

/**
 * Verified, institution-approved public case studies.
 * Keep empty until real verified case studies and approved media are supplied.
 */
export const APPROVED_CASE_STUDIES: CampaignCaseStudy[] = [];

/**
 * Returns only verified, privacy-allowlisted public campaigns.
 * Demo preview examples are dynamically imported ONLY when ALLOW_DEMO_CASES === "true".
 */
export async function getPublicCampaigns(): Promise<{
  campaigns: CampaignCaseStudy[];
  isDemoMode: boolean;
}> {
  const allowDemo = process.env.ALLOW_DEMO_CASES === "true";
  const verified = filterApprovedCampaigns(APPROVED_CASE_STUDIES, false);

  if (verified.length > 0) {
    return { campaigns: verified, isDemoMode: false };
  }

  if (allowDemo) {
    const { DEMO_PREVIEW_CASE_STUDIES } = await import("./demo-preview");
    const demoCampaigns = filterApprovedCampaigns(
      DEMO_PREVIEW_CASE_STUDIES,
      true
    );
    return { campaigns: demoCampaigns, isDemoMode: demoCampaigns.length > 0 };
  }

  return { campaigns: [], isDemoMode: false };
}
