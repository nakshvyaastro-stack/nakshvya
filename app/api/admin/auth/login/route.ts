import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createAdminSessionToken,
  verifyAdminPassword,
  ADMIN_SESSION_COOKIE,
} from "@/src/lib/auth/adminAuth";

export async function POST(req: NextRequest) {
  try {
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
      return NextResponse.json(
        { error: "Invalid administrative credentials. Access denied." },
        { status: 401 }
      );
    }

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
