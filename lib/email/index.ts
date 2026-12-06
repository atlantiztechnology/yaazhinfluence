import {
  CAMPAIGN_GOAL_LABELS,
  type InquiryInput,
} from "../validation/inquiry";

export interface SendInquiryResult {
  ok: boolean;
  mode: "resend" | "local-mock" | "unconfigured";
  messageId?: string;
}

const SAFE_EMAIL_REGEX = /^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/;

function sanitizeSingleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function sanitizeEmailAddress(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || trimmed.length > 160 || /[\r\n]/.test(trimmed)) {
    return null;
  }
  return SAFE_EMAIL_REGEX.test(trimmed) ? trimmed : null;
}

export function isEmailConfigured(): boolean {
  if (process.env.LOCAL_TEST_MODE === "true") {
    return true;
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = sanitizeEmailAddress(process.env.INQUIRY_FROM_EMAIL);
  const toEmail = sanitizeEmailAddress(process.env.INQUIRY_TO_EMAIL);

  return Boolean(apiKey && fromEmail && toEmail);
}

function buildInquiryEmailText(input: InquiryInput): string {
  const lines = [
    "New College Campaign Inquiry",
    "============================",
    `Name: ${sanitizeSingleLine(input.name)}`,
    `Institution: ${sanitizeSingleLine(input.college)}`,
    `Work Email: ${sanitizeSingleLine(input.workEmail)}`,
    `Campaign Goal: ${CAMPAIGN_GOAL_LABELS[input.campaignGoal]}`,
  ];

  if (input.phone) {
    lines.push(`Phone: ${sanitizeSingleLine(input.phone)}`);
  }
  if (input.timeline) {
    lines.push(`Timeline: ${sanitizeSingleLine(input.timeline)}`);
  }
  if (input.budgetRange) {
    lines.push(`Budget Range: ${sanitizeSingleLine(input.budgetRange)}`);
  }

  lines.push("Consent Recorded: Yes");
  lines.push("");
  lines.push("Campaign Brief:");
  lines.push(input.message.trim());

  return lines.join("\n");
}

/**
 * Dispatches an inquiry strictly server-side via Resend REST API.
 * Uses a zero-network mock transport ONLY when LOCAL_TEST_MODE === "true".
 * Fails closed when unconfigured and never logs PII or leaks provider errors.
 */
export async function sendInquiryEmail(
  input: InquiryInput
): Promise<SendInquiryResult> {
  if (process.env.LOCAL_TEST_MODE === "true") {
    return {
      ok: true,
      mode: "local-mock",
      messageId: `local-mock-${Date.now()}`,
    };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = sanitizeEmailAddress(process.env.INQUIRY_FROM_EMAIL);
  const toEmail = sanitizeEmailAddress(process.env.INQUIRY_TO_EMAIL);
  const replyTo = sanitizeEmailAddress(input.workEmail);

  if (!apiKey || !fromEmail || !toEmail || !replyTo) {
    return {
      ok: false,
      mode: "unconfigured",
    };
  }

  const agencyName =
    sanitizeSingleLine(process.env.AGENCY_NAME || "Yaazh Influence") ||
    "Yaazh Influence";
  const subject = `[${agencyName} Inquiry] ${CAMPAIGN_GOAL_LABELS[input.campaignGoal]} — ${sanitizeSingleLine(input.college)}`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: replyTo,
        subject,
        text: buildInquiryEmailText(input),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return {
        ok: false,
        mode: "resend",
      };
    }

    const data = (await response.json().catch(() => null)) as {
      id?: string;
    } | null;

    return {
      ok: true,
      mode: "resend",
      messageId: typeof data?.id === "string" ? data.id : undefined,
    };
  } catch {
    return {
      ok: false,
      mode: "resend",
    };
  }
}
