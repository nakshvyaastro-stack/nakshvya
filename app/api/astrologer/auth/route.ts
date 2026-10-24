import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { createAstroSessionToken, ASTRO_SESSION_COOKIE } from "@/src/lib/auth/astrologerAuth";
import { verifyPassword, hashPassword } from "@/src/lib/auth/passwords";
import {
  checkAuthRateLimit,
  recordAuthFailure,
  recordAuthSuccess,
} from "@/src/lib/auth/rateLimiter";

export async function POST(req: NextRequest) {
  try {
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "astro_ip_default";

    const body = await req.json().catch(() => ({}));
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const rateLimitKey = `astro_login:${ip}:${cleanEmail}`;

    // 1. Rate Limiting Check
    const rateCheck = checkAuthRateLimit(rateLimitKey);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed login attempts. Temporarily locked for security. Please retry in ${rateCheck.retryAfterSeconds} seconds.`,
          retryAfter: rateCheck.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds || 60) },
        }
      );
    }

    const { isConnected } = await connectToDatabase();
    let astro: any = null;

    if (isConnected) {
      astro = await AstrologerModel.findOne({ email: cleanEmail }).lean();
    }

    if (!astro) {
      // Check memory fallback
      astro = Array.from(memoryFallbackStore.astrologers.values()).find(
        (a: any) => a.email && a.email.toLowerCase() === cleanEmail
      );
    }

    if (!astro) {
      recordAuthFailure(rateLimitKey);
      return NextResponse.json({ error: "No astrologer found with this email" }, { status: 404 });
    }

    if (!astro.isActive) {
      return NextResponse.json({ error: "This astrologer account is deactivated. Contact admin." }, { status: 403 });
    }

    // 2. Cryptographic Password Verification
    const isPasswordValid = verifyPassword(password, astro.passwordHash || "");
    if (!isPasswordValid) {
      const failStatus = recordAuthFailure(rateLimitKey);
      const remainingMsg = failStatus.locked
        ? "Account temporarily locked due to repeated failed attempts."
        : "Invalid password";
      return NextResponse.json({ error: remainingMsg }, { status: 401 });
    }

    // Reset rate limiter on success
    recordAuthSuccess(rateLimitKey);

    // 3. Auto-upgrade legacy plain text password to PBKDF2 hash
    if (astro.passwordHash && !astro.passwordHash.startsWith("pbkdf2:")) {
      const upgradedHash = hashPassword(password);
      if (isConnected) {
        await AstrologerModel.updateOne({ _id: astro._id }, { passwordHash: upgradedHash });
      } else {
        astro.passwordHash = upgradedHash;
      }
    }

    // 4. Update presence
    const now = new Date();
    if (isConnected) {
      await AstrologerModel.updateOne({ _id: astro._id }, { isOnline: true, lastHeartbeat: now });
    } else {
      astro.isOnline = true;
      astro.lastHeartbeat = now;
      memoryFallbackStore.astrologers.set(astro.slug, astro);
    }

    // 5. Create HMAC Signed Astrologer Session Token & Cookie
    const token = createAstroSessionToken(astro.slug);
    const cookieStore = await cookies();
    cookieStore.set(ASTRO_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 14 * 24 * 60 * 60, // 14 days
    });

    // Sanitize output (don't return password hash)
    const sanitized = { ...astro, isOnline: true, lastHeartbeat: now };
    delete sanitized.passwordHash;

    return NextResponse.json({
      status: "ok",
      token,
      message: "Login successful",
      astrologer: sanitized,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Login failed" }, { status: 500 });
  }
}
