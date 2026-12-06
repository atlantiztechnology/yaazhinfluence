export interface PublicBrandConfig {
  agencyName: string;
  founderName: string | null;
  founderDisplayRef: string;
  contactEmail: string | null;
  whatsappUrl: string | null;
  whatsappDisplay: string | null;
  serviceRegion: string | null;
  siteUrl: string;
  inquiryEnabled: boolean;
  isLocalTestMode: boolean;
}

const SIMPLE_EMAIL_REGEX = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function parseContactEmail(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || trimmed.length > 160 || /[\r\n]/.test(trimmed)) {
    return null;
  }
  return SIMPLE_EMAIL_REGEX.test(trimmed) ? trimmed : null;
}

function parseWhatsapp(raw: string | undefined): {
  whatsappUrl: string | null;
  whatsappDisplay: string | null;
} {
  const trimmed = raw?.trim();
  if (!trimmed || !/^[\d+\s()-]+$/.test(trimmed)) {
    return { whatsappUrl: null, whatsappDisplay: null };
  }

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) {
    return { whatsappUrl: null, whatsappDisplay: null };
  }

  const whatsappUrl = `https://wa.me/${digits}`;
  let whatsappDisplay = `+${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    whatsappDisplay = `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }

  return { whatsappUrl, whatsappDisplay };
}

function parseSiteUrl(raw: string | undefined): string {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return "http://localhost:3000";
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "http://localhost:3000";
    }
    return trimmed.replace(/\/+$/, "");
  } catch {
    return "http://localhost:3000";
  }
}

/**
 * Reads public-safe agency configuration from server environment variables.
 * Never invents missing founder/contact details and never exposes server secrets.
 */
export function getPublicBrandConfig(): PublicBrandConfig {
  const agencyName = process.env.AGENCY_NAME?.trim() || "Yaazh Influence";
  const founderName = process.env.FOUNDER_NAME?.trim() || null;
  const founderDisplayRef = founderName ?? "our founder";
  const contactEmail = parseContactEmail(process.env.AGENCY_CONTACT_EMAIL);
  const { whatsappUrl, whatsappDisplay } = parseWhatsapp(
    process.env.AGENCY_WHATSAPP_NUMBER
  );
  const serviceRegion = process.env.SERVICE_REGION?.trim() || null;
  const siteUrl = parseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
  const isLocalTestMode = process.env.LOCAL_TEST_MODE === "true";

  const hasLiveInquiryConfig = Boolean(
    process.env.RESEND_API_KEY?.trim() &&
      process.env.INQUIRY_FROM_EMAIL?.trim() &&
      process.env.INQUIRY_TO_EMAIL?.trim() &&
      process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );

  const inquiryEnabled = hasLiveInquiryConfig || isLocalTestMode;

  return {
    agencyName,
    founderName,
    founderDisplayRef,
    contactEmail,
    whatsappUrl,
    whatsappDisplay,
    serviceRegion,
    siteUrl,
    inquiryEnabled,
    isLocalTestMode,
  };
}
