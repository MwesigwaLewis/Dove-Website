import { createHash } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import type { NextRequest } from "next/server";

const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;
const limiters = new Map<string, Ratelimit>();
const localWindows = new Map<string, { count: number; reset: number }>();
let warnedAboutLocalFallback = false;

export interface RateLimitResult {
  success: boolean;
  reset: number;
}

export function getClientIdentifier(request: NextRequest): string {
  const forwardedFor =
    request.headers.get("x-vercel-forwarded-for") ||
    request.headers.get("x-real-ip");
  const address = forwardedFor?.split(",")[0]?.trim() || "unknown";
  return createHash("sha256").update(address).digest("hex");
}

export async function checkRateLimit(
  scope: string,
  identifier: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const key = `${scope}:${identifier}`;

  if (!redis) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Rate limiting requires configured Redis credentials.");
    }
    if (!warnedAboutLocalFallback) {
      console.warn("[rateLimit] No Redis credentials in development; using process-local limits.");
      warnedAboutLocalFallback = true;
    }
    return checkLocalWindow(key, limit, windowSeconds);
  }

  const limiterKey = `${scope}:${limit}:${windowSeconds}`;
  let limiter = limiters.get(limiterKey);
  if (!limiter) {
    limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      prefix: `dove:${scope}`,
      analytics: false,
    });
    limiters.set(limiterKey, limiter);
  }

  try {
    const result = await limiter.limit(identifier);
    return { success: result.success, reset: result.reset };
  } catch (error) {
    if (process.env.NODE_ENV === "production") throw error;
    if (!warnedAboutLocalFallback) {
      console.warn("[rateLimit] Redis unavailable in development; using process-local limits.", error);
      warnedAboutLocalFallback = true;
    }
    return checkLocalWindow(key, limit, windowSeconds);
  }
}

function checkLocalWindow(key: string, limit: number, windowSeconds: number): RateLimitResult {
  const now = Date.now();
  let current = localWindows.get(key);
  if (!current || current.reset <= now) {
    current = { count: 0, reset: now + windowSeconds * 1000 };
    localWindows.set(key, current);
  }

  if (localWindows.size > 1000) {
    for (const [storedKey, window] of localWindows) {
      if (window.reset <= now) localWindows.delete(storedKey);
    }
  }

  current.count += 1;
  return { success: current.count <= limit, reset: current.reset };
}
