import { NextRequest, NextResponse } from "next/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel } from "@/src/lib/db/models";

import { auth } from "@/src/lib/auth/userAuth";

export async function POST(req: NextRequest) {
  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = authUserId;

    await dbConnect();
    if (!isDbConnected()) {
      return NextResponse.json({ error: "DB down" }, { status: 503 });
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; // +5:30 in ms
    const istDate = new Date(now.getTime() + istOffset);
    const todayStr = istDate.toISOString().split("T")[0];

    if (user.lastClaimDate === todayStr) {
      return NextResponse.json({ error: "Already claimed today" }, { status: 400 });
    }

    const yesterday = new Date(now.getTime() + istOffset - 24 * 60 * 60 * 1000);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    if (user.lastClaimDate === yesterdayStr) {
      user.claimStreak += 1;
    } else {
      user.claimStreak = 1;
    }

    user.lastClaimDate = todayStr;
    const isDay7 = user.claimStreak % 7 === 0;
    const bonus = isDay7 ? 20 : 5;

    user.freeCredits += bonus;
    await user.save();

    return NextResponse.json({
      success: true,
      added: bonus,
      newTotal: user.freeCredits,
      streak: user.claimStreak,
      isDay7,
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: "Claim failed" }, { status: 500 });
  }
}
