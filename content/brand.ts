export interface PublicBrandConfig {
  agencyName: string;
  founderName: string | null;
  founderDisplayRef: string;
  contactEmail: string | null;
  phoneUrl: string | null;
  phoneDisplay: string | null;
  whatsappUrl: string | null;
  whatsappDisplay: string | null;
  serviceRegion: string | null;
  siteUrl: string;
  inquiryEnabled: boolean;
  isLocalTestMode: boolean;
}

const DEFAULT_CONTACT_EMAIL = "Yaazhinfluence@gmail.com";
const DEFAULT_CONTACT_PHONE = "+91 99940 51133";

const SIMPLE_EMAIL_REGEX = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function parseContactEmail(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || trimmed.length > 160 || /[\r\n]/.test(trimmed)) {
    return null;
  }
  return SIMPLE_EMAIL_REGEX.test(trimmed) ? trimmed : null;
}

function parseWhatsapp(raw: string | undefined): {
  phoneUrl: string | null;
  phoneDisplay: string | null;
  whatsappUrl: string | null;
  whatsappDisplay: string | null;
} {
  const trimmed = raw?.trim();
  if (!trimmed || !/^[\d+\s()-]+$/.test(trimmed)) {
    return {
      phoneUrl: null,
      phoneDisplay: null,
      whatsappUrl: null,
      whatsappDisplay: null,
    };
  }

  let digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    digits = `91${digits}`;
  }
  if (digits.length < 8 || digits.length > 15) {
    return {
      phoneUrl: null,
      phoneDisplay: null,
      whatsappUrl: null,
      whatsappDisplay: null,
    };
  }

  const whatsappUrl = `https://wa.me/${digits}`;
  const phoneUrl = `tel:+${digits}`;
  let display = `+${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    display = `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }

  return {
    phoneUrl,
    phoneDisplay: display,
    whatsappUrl,
    whatsappDisplay: display,
  };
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
  const rawEmail = process.env.AGENCY_CONTACT_EMAIL?.trim();
  const contactEmail = parseContactEmail(
    rawEmail ? rawEmail : DEFAULT_CONTACT_EMAIL
  );
  const rawWhatsapp = process.env.AGENCY_WHATSAPP_NUMBER?.trim();
  const { phoneUrl, phoneDisplay, whatsappUrl, whatsappDisplay } = parseWhatsapp(
    rawWhatsapp ? rawWhatsapp : DEFAULT_CONTACT_PHONE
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
    phoneUrl,
    phoneDisplay,
    whatsappUrl,
    whatsappDisplay,
    serviceRegion,
    siteUrl,
    inquiryEnabled,
    isLocalTestMode,
  };
}
