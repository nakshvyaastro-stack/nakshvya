import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/src/lib/auth/adminAuth";

export const ASTRO_SESSION_COOKIE = "astroguru_astro_session";
const SESSION_SECRET = process.env.SESSION_SECRET || "astroguru-astrologer-portal-secret-key-2026";

/**
 * Creates an HMAC-SHA256 signed astrologer session token.
 * Format: "astro:<slug>:<timestamp>:<hmac>"
 */
export function createAstroSessionToken(slug: string): string {
  const cleanSlug = (slug || "").trim().toLowerCase();
  const timestamp = Date.now().toString();
  const payload = `astro:${cleanSlug}:${timestamp}`;
  const hmac = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  return `${payload}:${hmac}`;
}

/**
 * Verifies validity and signature of an astrologer session token.
 * If expectedSlug is specified, ensures the token belongs to that specific astrologer.
 */
export function verifyAstroSessionToken(
  token: string | null | undefined,
  expectedSlug?: string
): { authorized: boolean; slug?: string } {
  if (!token || typeof token !== "string") return { authorized: false };

  const parts = token.split(":");
  if (parts.length !== 4) return { authorized: false };

  const [role, tokenSlug, timestampStr, signature] = parts;
  if (role !== "astro" || !tokenSlug) return { authorized: false };

  const timestamp = parseInt(timestampStr, 10);
  if (isNaN(timestamp)) return { authorized: false };

  // Max session validity: 14 days
  const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
  if (Date.now() - timestamp > FOURTEEN_DAYS_MS || Date.now() < timestamp) {
    return { authorized: false };
  }

  // Cryptographically verify HMAC
  const payload = `${role}:${tokenSlug}:${timestampStr}`;
  const expectedHmac = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");

  try {
    const sigBuf = Buffer.from(signature, "hex");
    const expBuf = Buffer.from(expectedHmac, "hex");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { authorized: false };
    }
  } catch {
    return { authorized: false };
  }

  // If specific slug is expected, enforce matching identity
  if (expectedSlug && tokenSlug.toLowerCase() !== expectedSlug.trim().toLowerCase()) {
    return { authorized: false, slug: tokenSlug };
  }

  return { authorized: true, slug: tokenSlug };
}

/**
 * Verifies if incoming request carries a valid astrologer session.
 * Checks Cookie, Authorization Bearer, x-astro-token, and URL token.
 * Also grants access to administrators.
 */
export async function verifyAstrologerRequest(
  req: Request,
  expectedSlug?: string
): Promise<{ authorized: boolean; slug?: string; error?: string }> {
  // 1. Check HTTP-only cookie
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ASTRO_SESSION_COOKIE)?.value;
    if (sessionCookie) {
      const res = verifyAstroSessionToken(sessionCookie, expectedSlug);
      if (res.authorized) return res;
    }
  } catch {
    // Ignore cookie read error
  }

  // 2. Check Authorization Bearer header
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7).trim();
    const res = verifyAstroSessionToken(token, expectedSlug);
    if (res.authorized) return res;
  }

  // 3. Check custom headers (x-astro-token, x-astrologer-token)
  const headerToken = req.headers.get("x-astro-token") || req.headers.get("x-astrologer-token");
  if (headerToken) {
    const res = verifyAstroSessionToken(headerToken.trim(), expectedSlug);
    if (res.authorized) return res;
  }

  // 4. Check query param for beacon or fetch
  try {
    const url = new URL(req.url);
    const queryToken = url.searchParams.get("astroToken");
    if (queryToken) {
      const res = verifyAstroSessionToken(queryToken.trim(), expectedSlug);
      if (res.authorized) return res;
    }
  } catch {
    // Ignore URL parse error
  }

  // 5. Allow Platform Admin to inspect/manage
  try {
    const adminCheck = await verifyAdminRequest(req);
    if (adminCheck.authorized) {
      return { authorized: true, slug: expectedSlug };
    }
  } catch {
    // Ignore admin check error
  }

  return {
    authorized: false,
    error: "Unauthorized: Valid astrologer credentials or session required.",
  };
}

/**
 * Route guard helper for Astrologer API endpoints.
 * Returns null if authorized, or a 401/403 NextResponse if unauthorized.
 */
export async function requireAstrologer(
  req: Request,
  expectedSlug?: string
): Promise<NextResponse | null> {
  const result = await verifyAstrologerRequest(req, expectedSlug);
  if (!result.authorized) {
    return NextResponse.json(
      { error: result.error || "Access denied: Valid astrologer authentication required." },
      { status: 401 }
    );
  }
  return null;
}
