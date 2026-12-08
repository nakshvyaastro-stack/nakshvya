import { NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel, memoryFallbackStore } from "@/src/lib/db/models";
import { createLogger } from "../../../../src/lib/errorLogger";
import type { AICreditProfile } from "../../../../src/types";

const log = createLogger("AiCreditsAPI");

export async function GET() {
  try {
    let userId: string | null = null;
    try {
      const authRes = await auth();
      userId = authRes.userId;
    } catch {
      userId = null;
    }
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let isConnected = false;
    try {
      await dbConnect();
      isConnected = isDbConnected();
    } catch (dbError) {
      log.warn("GET /api/user/ai-credits DB connection failed, using fallback", { err: String(dbError) });
    }

    let user: any;
    if (isConnected) {
      user = await UserModel.findById(userId);
    } else {
      user = memoryFallbackStore.getUser(userId);
    }

    if (!user) {
      // Return honest defaults if not found (no fabricated metrics)
      return NextResponse.json({
        planName: "Explorer Free",
        dailyCreditsLimit: 100,
        creditsRemaining: 100,
        creditsUsedToday: 0,
        totalTokensSaved: 0,
        deterministicQueriesCount: 0,
        llmQueriesCount: 0,
        expiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
      });
    }

    const aiCreditProfile: AICreditProfile = {
      planName: user.aiCreditProfile?.dailyCreditsLimit ? "₹10 / 24-Hour Pass" : "Explorer Free",
      dailyCreditsLimit: user.aiCreditProfile?.dailyCreditsLimit ?? 100,
      creditsRemaining: user.aiCredits ?? 100,
      creditsUsedToday: user.aiCreditProfile?.creditsUsedToday ?? 0,
      totalTokensSaved: user.aiCreditProfile?.totalTokensSaved ?? 0,
      deterministicQueriesCount: user.aiCreditProfile?.deterministicQueriesCount ?? 0,
      llmQueriesCount: user.aiCreditProfile?.llmQueriesCount ?? 0,
      expiresAt: user.aiCreditProfile?.expiresAt?.toISOString() ?? new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    };

    return NextResponse.json(aiCreditProfile);
  } catch (error) {
    log.error(error, "GET /api/user/ai-credits");
    return NextResponse.json({ error: "Failed to fetch AI credits" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    let userId: string | null = null;
    try {
      const authRes = await auth();
      userId = authRes.userId;
    } catch {
      userId = null;
    }
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { action, payload } = body;
    
    // payload should be OrchestratorTrace for "deduct"
    // and { amount: number } for "recharge"

    let isConnected = false;
    try {
      await dbConnect();
      isConnected = isDbConnected();
    } catch (dbError) {
      log.warn("POST /api/user/ai-credits DB connection failed", { err: String(dbError) });
    }

    let user: any;
    if (isConnected) {
      user = await UserModel.findById(userId);
    } else {
      user = memoryFallbackStore.getUser(userId);
    }

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (action === "deduct" && payload) {
      const trace = payload;
      const creditsToDeduct = trace.routeDecision?.creditsCharged ?? 0;
      
      const prevCredits = user.aiCredits ?? 86;
      user.aiCredits = Math.max(0, prevCredits - creditsToDeduct);
      
      if (!user.aiCreditProfile) user.aiCreditProfile = {};
      
      user.aiCreditProfile.creditsUsedToday = (user.aiCreditProfile.creditsUsedToday ?? 14) + creditsToDeduct;
      user.aiCreditProfile.totalTokensSaved = (user.aiCreditProfile.totalTokensSaved ?? 48920) + Math.max(0, (trace.rawTokensEstimate ?? 0) - (trace.prunedTokensSent ?? 0));
      
      if (trace.isDeterministic || trace.routeDecision?.providerName === "Deterministic Engine" || trace.cached) {
        user.aiCreditProfile.deterministicQueriesCount = (user.aiCreditProfile.deterministicQueriesCount ?? 8) + 1;
      } else {
        user.aiCreditProfile.llmQueriesCount = (user.aiCreditProfile.llmQueriesCount ?? 3) + 1;
      }

    } else if (action === "recharge") {
      const amount = 100; // Fixed canonical pass allocation: 100 AI credits per ₹10 pass
      const passCost = 10;
      if ((user.paidCredits || 0) < passCost) {
        return NextResponse.json(
          { error: "Insufficient wallet balance (₹10 required). Please recharge your wallet first." },
          { status: 402 }
        );
      }
      user.paidCredits = Math.max(0, (user.paidCredits || 0) - passCost);
      user.aiCredits = (user.aiCredits ?? 100) + amount;
      if (!user.aiCreditProfile) user.aiCreditProfile = {};
      user.aiCreditProfile.dailyCreditsLimit = (user.aiCreditProfile.dailyCreditsLimit ?? 100) + amount;
      user.aiCreditProfile.expiresAt = new Date(Date.now() + 24 * 3600 * 1000);
    }

    if (isConnected) {
      await user.save();
    }

    const updatedProfile: AICreditProfile = {
      planName: "₹10 / 24-Hour Pass",
      dailyCreditsLimit: user.aiCreditProfile?.dailyCreditsLimit ?? 100,
      creditsRemaining: user.aiCredits ?? 86,
      creditsUsedToday: user.aiCreditProfile?.creditsUsedToday ?? 14,
      totalTokensSaved: user.aiCreditProfile?.totalTokensSaved ?? 48920,
      deterministicQueriesCount: user.aiCreditProfile?.deterministicQueriesCount ?? 8,
      llmQueriesCount: user.aiCreditProfile?.llmQueriesCount ?? 3,
      expiresAt: user.aiCreditProfile?.expiresAt?.toISOString() ?? new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    };

    return NextResponse.json(updatedProfile);
  } catch (error) {
    log.error(error, "POST /api/user/ai-credits");
    return NextResponse.json({ error: "Failed to update AI credits" }, { status: 500 });
  }
}
