import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createAdminSessionToken,
  verifyAdminPassword,
  ADMIN_SESSION_COOKIE,
} from "@/src/lib/auth/adminAuth";
import {
  checkAuthRateLimit,
  recordAuthFailure,
  recordAuthSuccess,
} from "@/src/lib/auth/rateLimiter";

export async function POST(req: NextRequest) {
  try {
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "admin_ip_default";
    const rateLimitKey = `admin_login:${ip}`;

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

    const body = await req.json().catch(() => ({}));
    const { password, pin } = body;
    const candidate = password || pin;

    if (!candidate) {
      return NextResponse.json(
        { error: "Administrative password/PIN is required" },
        { status: 400 }
      );
    }

    const isValid = await verifyAdminPassword(candidate);
    if (!isValid) {
      const failStatus = recordAuthFailure(rateLimitKey);
      const remainingMsg = failStatus.locked
        ? "Account temporarily locked due to repeated failed attempts."
        : `Invalid administrative credentials.`;
      return NextResponse.json(
        { error: remainingMsg },
        { status: 401 }
      );
    }

    // Reset rate limiter on success
    recordAuthSuccess(rateLimitKey);

    const token = createAdminSessionToken();

    // Set secure HttpOnly cookie
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return NextResponse.json({
      status: "ok",
      token,
      message: "Admin authentication successful",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Authentication error occurred" },
      { status: 500 }
    );
  }
}
