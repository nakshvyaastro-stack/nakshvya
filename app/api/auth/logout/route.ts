import { NextResponse } from "next/server";
import { USER_COOKIE_NAME } from "@/src/lib/auth/userAuth";

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set({
    name: USER_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
