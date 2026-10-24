import { NextRequest, NextResponse } from "next/server";
import { runGoldenTestSuite } from "@/src/lib/vedicEngine/calculationEngine";
import { requireAdmin } from "@/src/lib/auth/adminAuth";

export async function GET(req: NextRequest) {
  // Guard golden calculation test suite: admin or development only
  if (process.env.NODE_ENV === "production") {
    const authErr = await requireAdmin(req);
    if (authErr) return authErr;
  }

  const report = runGoldenTestSuite();
  return NextResponse.json(report);
}
