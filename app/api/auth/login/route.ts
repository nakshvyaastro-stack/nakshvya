import { NextRequest, NextResponse } from "next/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel } from "@/src/lib/db/models";
import { verifyPassword } from "@/src/lib/auth/passwords";
import { signUserToken, getUserSessionCookieOptions } from "@/src/lib/auth/userAuth";
import { checkAuthRateLimit, recordAuthFailure } from "@/src/lib/auth/rateLimiter";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rate = checkAuthRateLimit(`auth:login:${ip}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    await dbConnect();
    if (!isDbConnected()) {
      return NextResponse.json(
        { error: "Database connection unavailable. Please try again shortly." },
        { status: 503 }
      );
    }

    const user = await UserModel.findOne({ email }).lean();
    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = verifyPassword(password, user.passwordHash);
    if (!valid) {
      recordAuthFailure(`auth:login:${ip}`);
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = signUserToken({
      userId: user._id,
      email: user.email || email,
      displayName: user.displayName || email.split("@")[0],
    });

    const res = NextResponse.json({
      success: true,
      user: {
        id: user._id,
        email: user.email || email,
        displayName: user.displayName || email.split("@")[0],
      },
    });
    res.cookies.set(getUserSessionCookieOptions(token));
    return res;
  } catch (err: unknown) {
    console.error("[Auth Login] Error:", err);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
