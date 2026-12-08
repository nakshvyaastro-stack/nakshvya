import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { CallSessionModel } from "@/src/lib/db/models";

export async function POST(req: NextRequest) {
  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { counsellorSlug = "acharya", ratePerMinute = 25 } = body;
    const userId = authUserId;

    // Strict Sanitization: Allow 0 (free) or positive ratePerMinute
    const numRate = Number(ratePerMinute);
    const sanitizedRate = Number.isNaN(numRate) || numRate < 0 ? 25 : numRate === 0 ? 0 : Math.max(1, Math.min(500, Math.round(numRate)));

    await dbConnect();
    if (isDbConnected()) {
      const session = await CallSessionModel.create({
        userId,
        counsellorSlug,
        ratePerMinute: sanitizedRate,
        startTime: new Date(),
        status: "active",
      });
      return NextResponse.json({ sessionId: session._id, status: "active" });
    }

    const simId = `call_${Date.now()}`;
    return NextResponse.json({ sessionId: simId, status: "active" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
