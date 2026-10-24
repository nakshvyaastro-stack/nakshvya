import { NextRequest, NextResponse } from "next/server";
import { quotaManager } from "@/src/lib/llm/quotaManager";
import { requireAdmin } from "@/src/lib/auth/adminAuth";

export async function GET(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  return NextResponse.json({
    status: "ok",
    states: quotaManager.getAllStates(),
  });
}
