import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import * as nodeModule from "node:module";
import path from "node:path";
import test, { afterEach } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

interface ResolveContext {
  parentURL?: string;
}

type NextResolve = (specifier: string, context: ResolveContext) => unknown;

const registerHooksFn = (
  nodeModule as unknown as {
    registerHooks?: (hooks: {
      resolve: (
        specifier: string,
        context: ResolveContext,
        nextResolve: NextResolve
      ) => unknown;
    }) => void;
  }
).registerHooks;

// Resolve Next.js extensionless TS imports and `@/` aliases for Node's native TS runner.
registerHooksFn?.({
  resolve(specifier: string, context: ResolveContext, nextResolve: NextResolve) {
    if (specifier === "next/server") {
      return nextResolve("next/server.js", context);
    }
    if (specifier.startsWith("@/")) {
      const target = path.resolve(process.cwd(), specifier.slice(2));
      for (const ext of ["", ".ts", ".tsx", "/index.ts"]) {
        if (existsSync(target + ext)) {
          return nextResolve(pathToFileURL(target + ext).href, context);
        }
      }
    }
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !path.extname(specifier) &&
      context.parentURL?.startsWith("file:")
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const target = path.resolve(parentDir, specifier);
      for (const ext of [".ts", ".tsx", "/index.ts"]) {
        if (existsSync(target + ext)) {
          return nextResolve(pathToFileURL(target + ext).href, context);
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

const { getPublicBrandConfig } = await import("../../content/brand");
const { APPROVED_CASE_STUDIES, getPublicCampaigns } = await import(
  "../../content/campaigns"
);
const { SERVICE_OFFERINGS, APPROVAL_TIMELINE } = await import(
  "../../content/services"
);
const { validateInquiryPayload, CAMPAIGN_GOALS } = await import(
  "../../lib/validation/inquiry"
);
const { assertNoCreatorIdentifiers, filterApprovedCampaigns } = await import(
  "../../lib/privacy/allowlist"
);
const {
  checkInquiryRateLimit,
  hashClientIp,
  resetLocalRateLimitStore,
} = await import("../../lib/rate-limit");
const { sendInquiryEmail, isEmailConfigured } = await import(
  "../../lib/email"
);
const { POST: inquiryPostHandler } = await import(
  "../../app/api/inquiry/route"
);
const { default: robots } = await import("../../app/robots");
const { default: sitemap } = await import("../../app/sitemap");
const { getCreativeAssetAvailability } = await import(
  "../../lib/media/manifest"
);

const ENV_KEYS = [
  "AGENCY_NAME",
  "FOUNDER_NAME",
  "AGENCY_CONTACT_EMAIL",
  "AGENCY_WHATSAPP_NUMBER",
  "SERVICE_REGION",
  "NEXT_PUBLIC_SITE_URL",
  "RESEND_API_KEY",
  "INQUIRY_FROM_EMAIL",
  "INQUIRY_TO_EMAIL",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "LOCAL_TEST_MODE",
  "ALLOW_DEMO_CASES",
] as const;

const originalEnv = Object.fromEntries(
  ENV_KEYS.map((key) => [key, process.env[key]])
);

function clearRelevantEnv() {
  for (const key of ENV_KEYS) {
    delete process.env[key];
  }
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = originalEnv[key];
    }
  }
  resetLocalRateLimitStore();
});

function buildValidPayload(overrides: Record<string, unknown> = {}) {
  return {
    name: "Dr. Kavitha Raman",
    college: "Meenakshi Institute of Technology",
    workEmail: "admissions@meenakshi.edu.in",
    campaignGoal: "admissions",
    message:
      "Planning an undergraduate admissions awareness wave for our June intake.",
    phone: "+91 98765 43210",
    timeline: "May–June 2026",
    budgetRange: "INR 1.5L–2.5L",
    consent: true,
    website: "",
    ...overrides,
  };
}

test("brand config preserves verified defaults and fails closed for unconfigured secrets", () => {
  clearRelevantEnv();
  const brand = getPublicBrandConfig();

  assert.equal(brand.agencyName, "Yaazh Influence");
  assert.equal(brand.founderName, null);
  assert.equal(brand.founderDisplayRef, "our founder");
  assert.equal(brand.contactEmail, "Yaazhinfluence@gmail.com");
  assert.equal(brand.phoneUrl, "tel:+919994051133");
  assert.equal(brand.phoneDisplay, "+91 99940 51133");
  assert.equal(brand.whatsappUrl, "https://wa.me/919994051133");
  assert.equal(brand.whatsappDisplay, "+91 99940 51133");
  assert.equal(brand.serviceRegion, null);
  assert.equal(brand.siteUrl, "http://localhost:3000");
  assert.equal(brand.inquiryEnabled, false);
  assert.equal(brand.isLocalTestMode, false);
});

test("brand config validates email, whatsapp digits, and enables inquiry in LOCAL_TEST_MODE", () => {
  clearRelevantEnv();
  process.env.FOUNDER_NAME = "Ananya S.";
  process.env.AGENCY_CONTACT_EMAIL = "hello@yaazhinfluence.example";
  process.env.AGENCY_WHATSAPP_NUMBER = "+91 98765 43210";
  process.env.SERVICE_REGION = "Tamil Nadu";
  process.env.LOCAL_TEST_MODE = "true";

  const brand = getPublicBrandConfig();
  assert.equal(brand.founderName, "Ananya S.");
  assert.equal(brand.founderDisplayRef, "Ananya S.");
  assert.equal(brand.contactEmail, "hello@yaazhinfluence.example");
  assert.equal(brand.whatsappUrl, "https://wa.me/919876543210");
  assert.equal(brand.whatsappDisplay, "+91 98765 43210");
  assert.equal(brand.serviceRegion, "Tamil Nadu");
  assert.equal(brand.inquiryEnabled, true);

  process.env.AGENCY_CONTACT_EMAIL = "invalid-email";
  process.env.AGENCY_WHATSAPP_NUMBER = "12345";
  const invalidBrand = getPublicBrandConfig();
  assert.equal(invalidBrand.contactEmail, null);
  assert.equal(invalidBrand.whatsappUrl, null);
  assert.equal(invalidBrand.whatsappDisplay, null);
});

test("services content defines 4 tracks and 4 approval milestones without outcome guarantees", () => {
  assert.equal(SERVICE_OFFERINGS.length, 4);
  assert.deepEqual(
    SERVICE_OFFERINGS.map((s: { id: string }) => s.id),
    ["admissions", "events", "programs", "storytelling"]
  );
  assert.equal(APPROVAL_TIMELINE.length, 4);
  for (const offering of SERVICE_OFFERINGS) {
    assert.ok(!/\bguarantee[ds]?\b/i.test(offering.subtitle));
    assert.ok(!/\bguarantee[ds]?\b/i.test(offering.previewSummary));
  }
});

test("campaigns stay empty in production mode and load 4 preview items only when ALLOW_DEMO_CASES=true", async () => {
  clearRelevantEnv();
  assert.equal(APPROVED_CASE_STUDIES.length, 0);

  const prodResult = await getPublicCampaigns();
  assert.equal(prodResult.campaigns.length, 0);
  assert.equal(prodResult.isDemoMode, false);

  process.env.ALLOW_DEMO_CASES = "true";
  const demoResult = await getPublicCampaigns();
  assert.equal(demoResult.isDemoMode, true);
  assert.equal(demoResult.campaigns.length, 4);
  for (const item of demoResult.campaigns) {
    assert.ok(item.approvedTitle.startsWith("[LOCAL PREVIEW EXAMPLE]"));
    assert.equal(
      item.clientLabel,
      "Higher education client, Tamil Nadu — Local Preview"
    );
    assert.equal(item.approvedMedia, null);
    for (const metric of item.metrics) {
      assert.equal(
        metric.value,
        "Preview placeholder — awaiting verified data"
      );
    }
  }
});

test("inquiry validation accepts valid input, enforces consent, and blocks CR/LF injection", () => {
  assert.deepEqual(CAMPAIGN_GOALS, [
    "admissions",
    "events",
    "programs",
    "storytelling",
    "other",
  ]);

  const valid = validateInquiryPayload(buildValidPayload());
  assert.equal(valid.success, true);

  const missingConsent = validateInquiryPayload(
    buildValidPayload({ consent: false })
  );
  assert.equal(missingConsent.success, false);
  if (!missingConsent.success) {
    assert.ok("consent" in missingConsent.fieldErrors);
  }

  const crlfEmail = validateInquiryPayload(
    buildValidPayload({
      workEmail: "admissions@college.edu\r\nBcc: evil@attacker.example",
    })
  );
  assert.equal(crlfEmail.success, false);
  if (!crlfEmail.success) {
    assert.ok("workEmail" in crlfEmail.fieldErrors);
  }

  const trailingNewlineEmail = validateInquiryPayload(
    buildValidPayload({
      workEmail: "admissions@college.edu\n",
    })
  );
  assert.equal(trailingNewlineEmail.success, false);
});

test("privacy allowlist blocks creator handles/URLs and strips unapproved or extra fields", () => {
  assert.doesNotThrow(() =>
    assertNoCreatorIdentifiers(
      "Contact admissions@college.edu for verified institutional program facts."
    )
  );

  assert.throws(() =>
    assertNoCreatorIdentifiers("Featured @campus_creator_99 in a reel.")
  );
  assert.throws(() =>
    assertNoCreatorIdentifiers("See https://instagram.com/creator_profile")
  );
  assert.throws(() =>
    assertNoCreatorIdentifiers("Negotiated creator rate for two deliverables.")
  );

  const filtered = filterApprovedCampaigns(
    [
      {
        id: "unapproved-1",
        slug: "unapproved-1",
        campaignType: "admissions",
        campaignTypeLabel: "Admissions Awareness",
        approvedTitle: "Draft Campaign",
        clientLabel: "Higher education client",
        objective: "Draft objective",
        agencyRole: "Draft role",
        executionSummary: "Draft summary",
        visualVariant: "brief-flow",
        approvedMedia: null,
        metrics: [],
        approved: false,
      },
      {
        id: "demo-1",
        slug: "demo-1",
        campaignType: "events",
        campaignTypeLabel: "Campus Events",
        approvedTitle: "[LOCAL PREVIEW EXAMPLE] Campus Event",
        clientLabel: "Higher education client, Tamil Nadu — Local Preview",
        objective: "Objective",
        agencyRole: "Role",
        executionSummary: "Summary",
        visualVariant: "campus-pulse",
        approvedMedia: null,
        metrics: [],
        approved: true,
        isDemoPreview: true,
      },
    ],
    false
  );

  assert.equal(filtered.length, 0);
});

test("rate limiter fails closed when unconfigured and limits 5 requests per 15 min in LOCAL_TEST_MODE", async () => {
  clearRelevantEnv();
  const unconfigured = await checkInquiryRateLimit("203.0.113.10");
  assert.equal(unconfigured.configured, false);
  assert.equal(unconfigured.allowed, false);

  const hashed = hashClientIp("203.0.113.10");
  assert.equal(hashed.length, 64);
  assert.ok(!hashed.includes("203.0.113.10"));

  process.env.LOCAL_TEST_MODE = "true";
  for (let i = 0; i < 5; i++) {
    const attempt = await checkInquiryRateLimit("203.0.113.10");
    assert.equal(attempt.configured, true);
    assert.equal(attempt.allowed, true);
  }
  const sixth = await checkInquiryRateLimit("203.0.113.10");
  assert.equal(sixth.configured, true);
  assert.equal(sixth.allowed, false);
  assert.ok(sixth.resetAfterSeconds > 0);
});

test("email transport fails closed without config and uses zero-network mock in LOCAL_TEST_MODE", async () => {
  clearRelevantEnv();
  assert.equal(isEmailConfigured(), false);

  const valid = validateInquiryPayload(buildValidPayload());
  assert.equal(valid.success, true);
  if (!valid.success) return;

  const failClosed = await sendInquiryEmail(valid.data);
  assert.equal(failClosed.ok, false);
  assert.equal(failClosed.mode, "unconfigured");

  process.env.LOCAL_TEST_MODE = "true";
  assert.equal(isEmailConfigured(), true);

  const originalFetch = globalThis.fetch;
  let fetchCalled = false;
  globalThis.fetch = async () => {
    fetchCalled = true;
    throw new Error("Network must not be called in LOCAL_TEST_MODE");
  };

  try {
    const mockResult = await sendInquiryEmail(valid.data);
    assert.equal(mockResult.ok, true);
    assert.equal(mockResult.mode, "local-mock");
    assert.equal(fetchCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("API route enforces body limit, fail-closed 503, honeypot, Zod 400, simulated 500, 200 success, and 429 rate limit", async () => {
  clearRelevantEnv();

  // 1. Fail-closed 503 when unconfigured
  const unconfiguredRes = await inquiryPostHandler(
    new Request("http://localhost:3000/api/inquiry", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(buildValidPayload()),
    })
  );
  assert.equal(unconfiguredRes.status, 503);

  // Enable LOCAL_TEST_MODE
  process.env.LOCAL_TEST_MODE = "true";

  // 2. Payload > 16KB rejected with 413
  const oversizedRes = await inquiryPostHandler(
    new Request("http://localhost:3000/api/inquiry", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(buildValidPayload({ message: "a".repeat(17000) })),
    })
  );
  assert.equal(oversizedRes.status, 413);

  // 3. Honeypot triggers 400 rejection without consuming rate-limit quota
  const honeypotRes = await inquiryPostHandler(
    new Request("http://localhost:3000/api/inquiry", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "198.51.100.7",
      },
      body: JSON.stringify(
        buildValidPayload({ website: "https://spam-bot.example" })
      ),
    })
  );
  assert.equal(honeypotRes.status, 400);

  // 4. Invalid Zod payload returns 400 with fieldErrors
  const invalidRes = await inquiryPostHandler(
    new Request("http://localhost:3000/api/inquiry", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "198.51.100.7",
      },
      body: JSON.stringify(buildValidPayload({ message: "Too short" })),
    })
  );
  assert.equal(invalidRes.status, 400);
  const invalidJson = (await invalidRes.json()) as {
    fieldErrors?: Record<string, string>;
  };
  assert.ok(invalidJson.fieldErrors?.message);

  // 5. Simulated 500 in LOCAL_TEST_MODE with x-test-simulate-error: true
  const simulatedErrRes = await inquiryPostHandler(
    new Request("http://localhost:3000/api/inquiry", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "198.51.100.7",
        "x-test-simulate-error": "true",
      },
      body: JSON.stringify(buildValidPayload()),
    })
  );
  assert.equal(simulatedErrRes.status, 500);

  // 6. Valid submissions succeed (3 more to reach 5 total for this IP: #4 Zod + #5 sim500 + 3x 200 = 5)
  for (let i = 0; i < 3; i++) {
    const okRes = await inquiryPostHandler(
      new Request("http://localhost:3000/api/inquiry", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "198.51.100.7",
        },
        body: JSON.stringify(buildValidPayload()),
      })
    );
    assert.equal(okRes.status, 200);
  }

  // 7. 6th request from same IP triggers 429
  const limitedRes = await inquiryPostHandler(
    new Request("http://localhost:3000/api/inquiry", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "198.51.100.7",
      },
      body: JSON.stringify(buildValidPayload()),
    })
  );
  assert.equal(limitedRes.status, 429);
  assert.ok(limitedRes.headers.get("retry-after"));
});

test("sitemap exposes exactly 5 routes and robots disallows indexing in preview/test modes", () => {
  clearRelevantEnv();
  process.env.NEXT_PUBLIC_SITE_URL = "https://yaazhinfluence.example";

  const entries = sitemap();
  assert.deepEqual(
    entries.map((entry: { url: string }) => entry.url),
    [
      "https://yaazhinfluence.example",
      "https://yaazhinfluence.example/about",
      "https://yaazhinfluence.example/services",
      "https://yaazhinfluence.example/work",
      "https://yaazhinfluence.example/contact",
    ]
  );

  const prodRobots = robots();
  assert.deepEqual(prodRobots.rules, {
    userAgent: "*",
    allow: "/",
    disallow: "/api/",
  });
  assert.equal(
    prodRobots.sitemap,
    "https://yaazhinfluence.example/sitemap.xml"
  );

  process.env.ALLOW_DEMO_CASES = "true";
  const demoRobots = robots();
  assert.deepEqual(demoRobots.rules, {
    userAgent: "*",
    disallow: "/",
  });
});

test("creative asset manifest checks real disk files and marks ungenerated assets pending", () => {
  const availability = getCreativeAssetAvailability();
  assert.equal(availability.counts.imagesTotal, 24);
  assert.equal(availability.counts.videosTotal, 14);
  assert.ok(availability.counts.imagesReady <= availability.counts.imagesTotal);
  assert.ok(availability.counts.videosReady <= availability.counts.videosTotal);

  for (const entry of Object.values(availability.images)) {
    if (entry.existsOnDisk) {
      assert.equal(entry.status, "generated");
      assert.ok(entry.files.length > 0);
    } else {
      assert.equal(entry.status, "pending");
    }
  }

  // Simulate serverless runtime (e.g. Vercel) where `public/` is on CDN, not on disk.
  const serverlessAvailability = getCreativeAssetAvailability(
    path.join(process.cwd(), "nonexistent-serverless-root")
  );
  assert.equal(serverlessAvailability.counts.imagesReady, 20);
  assert.equal(serverlessAvailability.counts.videosReady, 11);
  assert.ok(serverlessAvailability.heroVideoClips.length > 0);
  assert.ok(serverlessAvailability.heroMobileVideo);
  assert.ok(serverlessAvailability.heroPoster);
  assert.equal(serverlessAvailability.images["hero-creator-agency"]?.status, "pending");
});
