import type { CampaignCaseStudy } from "../../content/campaigns";

const HANDLE_PATTERN = /(^|[\s([{"'])@[a-zA-Z0-9_.]{2,}/;

const DISALLOWED_SOCIAL_URL_PATTERNS: RegExp[] = [
  /instagram\.com\//i,
  /youtube\.com\/(@|c\/|user\/)/i,
  /youtu\.be\//i,
  /tiktok\.com\/@/i,
  /(^|\/\/|\.)x\.com\//i,
  /twitter\.com\//i,
  /linkedin\.com\/in\//i,
];

const DISALLOWED_CREATOR_PII_PATTERNS: RegExp[] = [
  /\bcreator\s+(handle|name|email|phone|whatsapp|rate|fee|profile)\b/i,
  /\binfluencer\s+(handle|email|phone|whatsapp|rate|fee)\b/i,
  /\btalent\s+(fee|rate|contact)\b/i,
];

/**
 * Ensures public copy and case-study fields do not contain creator handles,
 * personal social profile URLs, or private creator/rate terminology.
 */
export function assertNoCreatorIdentifiers(text: string): void {
  if (!text) {
    return;
  }

  if (HANDLE_PATTERN.test(text)) {
    throw new Error(
      "Privacy allowlist violation: social @handle detected in public content."
    );
  }

  for (const pattern of DISALLOWED_SOCIAL_URL_PATTERNS) {
    if (pattern.test(text)) {
      throw new Error(
        "Privacy allowlist violation: creator social profile URL detected in public content."
      );
    }
  }

  for (const pattern of DISALLOWED_CREATOR_PII_PATTERNS) {
    if (pattern.test(text)) {
      throw new Error(
        "Privacy allowlist violation: creator identifier or rate term detected in public content."
      );
    }
  }
}

function validateCaseStudyAllowlist(item: CampaignCaseStudy): void {
  const fieldsToInspect = [
    item.id,
    item.slug,
    item.campaignTypeLabel,
    item.approvedTitle,
    item.clientLabel,
    item.objective,
    item.agencyRole,
    item.executionSummary,
  ];

  if (item.approvedMedia) {
    fieldsToInspect.push(item.approvedMedia.src, item.approvedMedia.alt);
    if (
      !item.approvedMedia.src.startsWith("/approved-media/") ||
      item.approvedMedia.src.includes("..")
    ) {
      throw new Error(
        "Privacy allowlist violation: approvedMedia.src must be a local /approved-media/ asset."
      );
    }
  }

  for (const metric of item.metrics) {
    fieldsToInspect.push(
      metric.label,
      metric.value,
      metric.definition,
      metric.period
    );
  }

  for (const field of fieldsToInspect) {
    assertNoCreatorIdentifiers(field);
  }
}

/**
 * Filters campaign records to strictly approved, allowlisted public fields.
 * Demo preview records are excluded unless `allowDemo` is explicitly true.
 */
export function filterApprovedCampaigns(
  items: readonly CampaignCaseStudy[],
  allowDemo: boolean
): CampaignCaseStudy[] {
  const result: CampaignCaseStudy[] = [];

  for (const item of items) {
    if (item.approved !== true) {
      continue;
    }
    if (item.isDemoPreview && !allowDemo) {
      continue;
    }

    validateCaseStudyAllowlist(item);

    result.push({
      id: item.id,
      slug: item.slug,
      campaignType: item.campaignType,
      campaignTypeLabel: item.campaignTypeLabel,
      approvedTitle: item.approvedTitle,
      clientLabel: item.clientLabel,
      objective: item.objective,
      agencyRole: item.agencyRole,
      executionSummary: item.executionSummary,
      visualVariant: item.visualVariant,
      approvedMedia: item.approvedMedia
        ? {
            src: item.approvedMedia.src,
            alt: item.approvedMedia.alt,
            width: item.approvedMedia.width,
            height: item.approvedMedia.height,
          }
        : null,
      metrics: item.metrics.map((metric) => ({
        label: metric.label,
        value: metric.value,
        definition: metric.definition,
        period: metric.period,
      })),
      approved: true,
      ...(allowDemo && item.isDemoPreview ? { isDemoPreview: true } : {}),
    });
  }

  return result;
}
