import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { quotaManager } from "@/src/lib/llm/quotaManager";

const ADMIN_USER_IDS = (process.env.ADMIN_CLERK_USER_IDS || "").split(",").filter(Boolean);

export async function GET() {
  const { userId } = await auth();
  if (!userId || ADMIN_USER_IDS.length === 0 || !ADMIN_USER_IDS.includes(userId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json({ status: "ok", states: quotaManager.getAllStates() });
}
