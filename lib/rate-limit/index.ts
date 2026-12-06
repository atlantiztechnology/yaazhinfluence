import { createHash } from "node:crypto";

const WINDOW_SECONDS = 15 * 60; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

export interface RateLimitResult {
  configured: boolean;
  allowed: boolean;
  remaining: number;
  resetAfterSeconds: number;
}

interface LocalBucket {
  count: number;
  expiresAtMs: number;
}

const localTestStore = new Map<string, LocalBucket>();

export function isRateLimitConfigured(): boolean {
  const hasUpstash = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
  return hasUpstash || process.env.LOCAL_TEST_MODE === "true";
}

export function hashClientIp(rawIp: string): string {
  const normalized = rawIp.trim() || "unknown";
  return createHash("sha256").update(normalized).digest("hex");
}

/**
 * Resets the in-memory store used exclusively when LOCAL_TEST_MODE === "true".
 */
export function resetLocalRateLimitStore(): void {
  localTestStore.clear();
}

function checkLocalTestRateLimit(hashedIp: string): RateLimitResult {
  const now = Date.now();
  const existing = localTestStore.get(hashedIp);

  if (!existing || existing.expiresAtMs <= now) {
    localTestStore.set(hashedIp, {
      count: 1,
      expiresAtMs: now + WINDOW_SECONDS * 1000,
    });
    return {
      configured: true,
      allowed: true,
      remaining: MAX_REQUESTS_PER_WINDOW - 1,
      resetAfterSeconds: WINDOW_SECONDS,
    };
  }

  existing.count += 1;
  const resetAfterSeconds = Math.max(
    1,
    Math.ceil((existing.expiresAtMs - now) / 1000)
  );

  if (existing.count > MAX_REQUESTS_PER_WINDOW) {
    return {
      configured: true,
      allowed: false,
      remaining: 0,
      resetAfterSeconds,
    };
  }

  return {
    configured: true,
    allowed: true,
    remaining: MAX_REQUESTS_PER_WINDOW - existing.count,
    resetAfterSeconds,
  };
}

async function checkUpstashRateLimit(
  hashedIp: string,
  restUrl: string,
  restToken: string
): Promise<RateLimitResult> {
  const baseUrl = restUrl.replace(/\/+$/, "");
  const bucket = Math.floor(Date.now() / (WINDOW_SECONDS * 1000));
  const key = `inquiry:rl:${hashedIp}:${bucket}`;

  try {
    const pipelineRes = await fetch(`${baseUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["TTL", key],
      ]),
      signal: AbortSignal.timeout(5000),
    });

    if (!pipelineRes.ok) {
      return {
        configured: true,
        allowed: false,
        remaining: 0,
        resetAfterSeconds: WINDOW_SECONDS,
      };
    }

    const payload = (await pipelineRes.json()) as Array<{
      result?: number;
      error?: string;
    }>;

    const count = Number(payload?.[0]?.result ?? 0);
    let ttl = Number(payload?.[1]?.result ?? -1);

    if (!Number.isFinite(count) || count <= 0) {
      return {
        configured: true,
        allowed: false,
        remaining: 0,
        resetAfterSeconds: WINDOW_SECONDS,
      };
    }

    if (count === 1 || ttl < 0) {
      await fetch(`${baseUrl}/expire/${encodeURIComponent(key)}/${WINDOW_SECONDS}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${restToken}`,
        },
        signal: AbortSignal.timeout(3000),
      }).catch(() => undefined);
      ttl = WINDOW_SECONDS;
    }

    if (count > MAX_REQUESTS_PER_WINDOW) {
      return {
        configured: true,
        allowed: false,
        remaining: 0,
        resetAfterSeconds: ttl > 0 ? ttl : WINDOW_SECONDS,
      };
    }

    return {
      configured: true,
      allowed: true,
      remaining: MAX_REQUESTS_PER_WINDOW - count,
      resetAfterSeconds: ttl > 0 ? ttl : WINDOW_SECONDS,
    };
  } catch {
    return {
      configured: true,
      allowed: false,
      remaining: 0,
      resetAfterSeconds: WINDOW_SECONDS,
    };
  }
}

/**
 * Enforces a 5 requests / 15 minutes limit keyed by SHA-256 hashed client IP.
 * Uses Upstash Redis REST in production; falls back to memory ONLY when
 * LOCAL_TEST_MODE === "true". Fails closed otherwise.
 */
export async function checkInquiryRateLimit(
  clientIp: string
): Promise<RateLimitResult> {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  const isLocalTest = process.env.LOCAL_TEST_MODE === "true";
  const hashedIp = hashClientIp(clientIp);

  if (restUrl && restToken && !isLocalTest) {
    return checkUpstashRateLimit(hashedIp, restUrl, restToken);
  }

  if (isLocalTest) {
    return checkLocalTestRateLimit(hashedIp);
  }

  return {
    configured: false,
    allowed: false,
    remaining: 0,
    resetAfterSeconds: 0,
  };
}
