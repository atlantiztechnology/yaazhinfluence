import { z } from "zod";

export const CAMPAIGN_GOALS = [
  "admissions",
  "events",
  "programs",
  "storytelling",
  "other",
] as const;

export type CampaignGoal = (typeof CAMPAIGN_GOALS)[number];

export const CAMPAIGN_GOAL_LABELS: Record<CampaignGoal, string> = {
  admissions: "Brand & Admissions Awareness",
  events: "Influencer & Live Events",
  programs: "Product & Program Launches",
  storytelling: "Creator & Campus Storytelling",
  other: "General / Multi-Vertical Campaign",
};

function singleLineText(label: string, min: number, max: number) {
  return z
    .string({ error: `${label} is required.` })
    .refine((val) => !/[\r\n]/.test(val), {
      error: `${label} must not contain line breaks.`,
    })
    .transform((val) => val.trim())
    .pipe(
      z
        .string()
        .min(min, { error: `${label} must be at least ${min} characters.` })
        .max(max, { error: `${label} must be ${max} characters or fewer.` })
    );
}

function optionalSingleLineText(label: string, max: number) {
  return z
    .string({ error: `${label} must be text.` })
    .refine((val) => !/[\r\n]/.test(val), {
      error: `${label} must not contain line breaks.`,
    })
    .transform((val) => val.trim())
    .pipe(
      z
        .string()
        .max(max, { error: `${label} must be ${max} characters or fewer.` })
    )
    .optional();
}

export const inquirySchema = z.object({
  name: singleLineText("Your name", 2, 100),
  college: singleLineText("College or university name", 2, 160),
  workEmail: z
    .string({ error: "Work email is required." })
    .refine((val) => !/[\r\n]/.test(val), {
      error: "Work email must not contain line breaks.",
    })
    .transform((val) => val.trim())
    .pipe(
      z
        .email({ error: "Enter a valid work email address." })
        .max(160, { error: "Work email must be 160 characters or fewer." })
    ),
  campaignGoal: z.enum(CAMPAIGN_GOALS, {
    error: "Select a campaign goal.",
  }),
  message: z
    .string({ error: "Campaign brief message is required." })
    .trim()
    .min(15, {
      error: "Please share at least 15 characters about your campaign goals.",
    })
    .max(2000, { error: "Message must be 2000 characters or fewer." }),
  phone: optionalSingleLineText("Phone number", 30),
  timeline: optionalSingleLineText("Timeline", 80),
  budgetRange: optionalSingleLineText("Budget range", 80),
  consent: z.literal(true, {
    error: "Please confirm consent before submitting your inquiry.",
  }),
  website: z
    .string()
    .max(200, { error: "Invalid submission." })
    .optional(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

export type InquiryValidationResult =
  | { success: true; data: InquiryInput }
  | { success: false; fieldErrors: Record<string, string> };

/**
 * Validates and normalizes an incoming college campaign inquiry payload.
 */
export function validateInquiryPayload(raw: unknown): InquiryValidationResult {
  const parsed = inquirySchema.safeParse(raw);
  if (parsed.success) {
    return { success: true, data: parsed.data };
  }

  const fieldErrors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key =
      issue.path.length > 0 ? String(issue.path[0]) : "_form";
    if (!(key in fieldErrors)) {
      fieldErrors[key] = issue.message;
    }
  }

  return { success: false, fieldErrors };
}
