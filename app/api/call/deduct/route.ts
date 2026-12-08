import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel, CallSessionModel, memoryFallbackStore } from "@/src/lib/db/models";

function getClientIP(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

const rateLimitCache = new Map<string, { count: number; expiresAt: number }>();
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const record = rateLimitCache.get(key);

  if (!record || now > record.expiresAt) {
    rateLimitCache.set(key, { count: 1, expiresAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return false;
  }

  record.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const clientIP = getClientIP(req);
    const limitKey = `${authUserId}:${clientIP}`;
    if (!checkRateLimit(limitKey)) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }

    const { sessionId, ratePerMinute = 25 } = await req.json();
    const userId = authUserId;
    
    // Strict Sanitization: Allow 0 (free) or positive ratePerMinute
    const parsedCost = Number(ratePerMinute);
    if (isNaN(parsedCost) || parsedCost < 0) {
      return NextResponse.json({ error: "Invalid ratePerMinute: must be 0 or positive." }, { status: 400 });
    }
    const perMinuteCost = parsedCost === 0 ? 0 : Math.max(1, Math.min(500, Math.round(parsedCost)));

    if (perMinuteCost === 0) {
      await dbConnect();
      if (isDbConnected() && sessionId) {
        await CallSessionModel.findOneAndUpdate(
          { _id: sessionId, userId: authUserId },
          { $inc: { durationSeconds: 60 } }
        );
      }
      return NextResponse.json({ success: true, deducted: 0 });
    }

    let remainingBalance = 0;
    await dbConnect();
    if (isDbConnected()) {
      const user = await UserModel.findById(userId);
      if (!user || user.paidCredits < perMinuteCost) {
        return NextResponse.json({
          success: false,
          insufficientBalance: true,
          remainingBalance: user?.paidCredits || 0,
        });
      }

      user.paidCredits -= perMinuteCost;
      await user.save();
      remainingBalance = user.paidCredits;

      if (sessionId) {
        await CallSessionModel.findOneAndUpdate(
          { _id: sessionId, userId: authUserId },
          { $inc: { durationSeconds: 60, totalDeducted: perMinuteCost } }
        );
      }
    } else {
      const user = memoryFallbackStore.getUser(userId);
      if ((user.paidCredits || 0) < perMinuteCost) {
        return NextResponse.json({
          success: false,
          insufficientBalance: true,
          remainingBalance: user.paidCredits || 0,
        });
      }
      user.paidCredits = (user.paidCredits || 0) - perMinuteCost;
      remainingBalance = user.paidCredits;
    }

    return NextResponse.json({
      success: true,
      deducted: perMinuteCost,
      remainingBalance,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
