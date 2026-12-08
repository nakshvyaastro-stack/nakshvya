import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel, memoryFallbackStore } from "@/src/lib/db/models";

export async function POST(request: NextRequest) {
  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();
    const body = await request.json().catch(() => ({}));
    const { displayName } = body;
    const userId = authUserId;

    if (isDbConnected()) {
      let user = await UserModel.findById(userId);
      let isNew = false;
      if (!user) {
        isNew = true;
        user = await UserModel.create({
          _id: userId,
          displayName: displayName || "",
          gender: "male",
          birthDate: "",
          birthTime: "12:00",
          birthTimeUnknown: false,
          birthPlace: "",
          isProfileComplete: false,
          freeCredits: 150,
          paidCredits: 0,
          claimStreak: 0,
          lastClaimDate: null,
        });
      } else if (displayName && (!user.displayName || user.displayName === "Astro Seeker")) {
        user.displayName = displayName;
        await user.save();
      }
      return NextResponse.json({ user: user.toObject(), isNew, fromCache: false });
    }

    const user = memoryFallbackStore.getUser(userId);
    if (displayName && (!user.displayName || user.displayName === "Astro Seeker")) {
      user.displayName = displayName;
    }
    return NextResponse.json({ user, isNew: false, fromCache: false });
  } catch (err: any) {
    console.error("[sync] error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
