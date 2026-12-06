import { NextResponse } from "next/server";
import { getPublicBrandConfig } from "../../../content/brand";
import { isEmailConfigured, sendInquiryEmail } from "../../../lib/email";
import {
  checkInquiryRateLimit,
  isRateLimitConfigured,
} from "../../../lib/rate-limit";
import { validateInquiryPayload } from "../../../lib/validation/inquiry";

const MAX_BODY_BYTES = 16 * 1024; // 16 KB

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export async function POST(request: Request) {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_BODY_BYTES) {
      return jsonResponse(
        { error: "Request payload exceeds the 16 KB limit." },
        413
      );
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ error: "Unable to read request body." }, 400);
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return jsonResponse(
      { error: "Request payload exceeds the 16 KB limit." },
      413
    );
  }

  const brand = getPublicBrandConfig();
  if (
    !brand.inquiryEnabled ||
    !isEmailConfigured() ||
    !isRateLimitConfigured()
  ) {
    return jsonResponse(
      {
        error:
          "Inquiry submission is currently unavailable. Please use a configured direct contact option.",
      },
      503
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "Invalid JSON payload." }, 400);
  }

  if (
    typeof parsedBody !== "object" ||
    parsedBody === null ||
    Array.isArray(parsedBody)
  ) {
    return jsonResponse({ error: "Invalid request payload." }, 400);
  }

  const record = parsedBody as Record<string, unknown>;
  if (typeof record.website === "string" && record.website.trim().length > 0) {
    return jsonResponse(
      { error: "Unable to process inquiry submission." },
      400
    );
  }

  const rateLimit = await checkInquiryRateLimit(getClientIp(request));
  if (!rateLimit.configured) {
    return jsonResponse(
      { error: "Inquiry submission is currently unavailable." },
      503
    );
  }

  if (!rateLimit.allowed) {
    return jsonResponse(
      {
        error:
          "Too many inquiry attempts from this network. Please wait before trying again.",
      },
      429,
      {
        "Retry-After": String(rateLimit.resetAfterSeconds),
      }
    );
  }

  const validation = validateInquiryPayload(parsedBody);
  if (!validation.success) {
    return jsonResponse(
      {
        error: "Please review the highlighted fields and try again.",
        fieldErrors: validation.fieldErrors,
      },
      400
    );
  }

  if (
    process.env.LOCAL_TEST_MODE === "true" &&
    request.headers.get("x-test-simulate-error") === "true"
  ) {
    return jsonResponse(
      {
        error:
          "Simulated delivery error in local test mode. Your entries have been preserved.",
      },
      500
    );
  }

  const result = await sendInquiryEmail(validation.data);
  if (!result.ok) {
    return jsonResponse(
      {
        error:
          "We could not deliver your inquiry right now. Please try again shortly or use a direct contact option.",
      },
      result.mode === "unconfigured" ? 503 : 502
    );
  }

  return jsonResponse(
    {
      ok: true,
      message:
        "Thank you. Your campaign inquiry has been received and will be reviewed directly.",
    },
    200
  );
}
