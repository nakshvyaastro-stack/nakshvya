import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/src/lib/auth/adminAuth";

export async function GET(req: NextRequest) {
  try {
    const check = await verifyAdminRequest(req);
    return NextResponse.json({
      authenticated: check.authorized,
    });
  } catch (err: any) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
}
