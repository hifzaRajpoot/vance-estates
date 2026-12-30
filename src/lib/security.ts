import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "vance_sid";
const FALLBACK_SECRET = crypto
  .createHash("sha256")
  .update(`vance-estates-dev:${process.cwd()}`)
  .digest("hex");

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || FALLBACK_SECRET;
}

function signValue(value: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(value)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Determines whether the incoming request arrived over HTTPS
 * (works behind reverse proxies like Vercel/Cloudflare and plain HTTP localhost).
 */
export function isHttpsRequest(request: NextRequest): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwarded) return forwarded === "https";
  return request.url.startsWith("https://");
}

/**
 * Verifies admin API key for sensitive endpoints such as GET /api/inquiries.
 */
export function isAuthorizedAdmin(request: NextRequest): boolean {
  const configured = process.env.ADMIN_API_KEY?.trim();
  if (!configured || configured.length < 12) return false;

  const provided =
    request.headers.get("x-admin-api-key")?.trim() ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";

  if (!provided) return false;
  return safeEqual(provided, configured);
}

/**
 * Generates a fresh cryptographically random client session ID.
 */
export function generateClientId(): string {
  return `ve_${crypto.randomUUID().replace(/-/g, "")}`;
}

/**
 * Reads and verifies the HMAC-signed HttpOnly session cookie.
 * Returns null if missing or tampered.
 */
export function readSignedClientId(request: NextRequest): string | null {
  const raw = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const dotIdx = raw.lastIndexOf(".");
  if (dotIdx <= 0) return null;

  const id = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  if (!id || !sig || !/^[a-zA-Z0-9_-]{12,64}$/.test(id)) return null;

  const expected = signValue(id);
  return safeEqual(sig, expected) ? id : null;
}

/**
 * Attaches a signed HttpOnly session cookie to the response.
 */
export function attachSignedClientCookie(
  response: NextResponse,
  options?: { clientId?: string; secure?: boolean }
): string {
  const id = options?.clientId ?? generateClientId();
  const sig = signValue(id);

  response.cookies.set(SESSION_COOKIE_NAME, `${id}.${sig}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: options?.secure ?? process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  return id;
}

/**
 * Lightweight in-memory sliding-window rate limiter per IP + bucket.
 */
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  request: NextRequest,
  bucket: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "local";

  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) ?? []).filter((t) => now - t < windowMs);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000)),
    };
  }

  timestamps.push(now);
  rateBuckets.set(key, timestamps);

  // Prevent unbounded map growth
  if (rateBuckets.size > 2000) {
    for (const [k, vals] of rateBuckets.entries()) {
      const fresh = vals.filter((t) => now - t < windowMs);
      if (fresh.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, fresh);
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}
