import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel } from "@/src/lib/db/models";
import { validateRealEmail } from "@/src/lib/auth/emailValidator";
import { hashPassword } from "@/src/lib/auth/passwords";
import { signUserToken, getUserSessionCookieOptions } from "@/src/lib/auth/userAuth";
import { checkAuthRateLimit } from "@/src/lib/auth/rateLimiter";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rate = checkAuthRateLimit(`auth:signup:${ip}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many signup attempts. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawName = String(body.name || "").trim();
    const rawEmail = String(body.email || "").trim();
    const rawPassword = String(body.password || "");

    if (!rawName || rawName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!rawPassword || rawPassword.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    // Free real-email check (format + typo + disposable list + DNS MX lookup)
    const emailCheck = await validateRealEmail(rawEmail);
    if (!emailCheck.valid) {
      return NextResponse.json(
        { error: emailCheck.reason || "Invalid email address." },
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

    const existing = await UserModel.findOne({ email: emailCheck.normalizedEmail }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please Sign In instead." },
        { status: 409 }
      );
    }

    const userId = `usr_${crypto.randomBytes(12).toString("hex")}`;
    const passwordHash = hashPassword(rawPassword);

    const newUser = await UserModel.create({
      _id: userId,
      displayName: rawName,
      email: emailCheck.normalizedEmail,
      passwordHash,
      emailVerified: true,
      freeCredits: 150,
      paidCredits: 0,
      isProfileComplete: false,
    });

    const token = signUserToken({
      userId: newUser._id,
      email: emailCheck.normalizedEmail,
      displayName: newUser.displayName,
    });

    const res = NextResponse.json(
      {
        success: true,
        user: {
          id: newUser._id,
          email: newUser.email,
          displayName: newUser.displayName,
        },
      },
      { status: 201 }
    );
    res.cookies.set(getUserSessionCookieOptions(token));
    return res;
  } catch (err: unknown) {
    console.error("[Auth Signup] Error:", err);
    return NextResponse.json(
      { error: "Signup failed. Please try again." },
      { status: 500 }
    );
  }
}
