import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { SavedKundliModel, memoryFallbackStore } from "@/src/lib/db/models";

/**
 * Saved Family & Friends Kundli profiles — CRUD.
 * GET  /api/user/kundli-profiles → list the signed-in user's saved charts
 * POST /api/user/kundli-profiles → save a new chart
 */

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();
    if (isDbConnected()) {
      const profiles = await SavedKundliModel.find({ userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();
      return NextResponse.json({ profiles, isDatabaseConnected: true });
    }

    const profiles = memoryFallbackStore.kundliProfiles.get(userId) || [];
    return NextResponse.json({ profiles, isDatabaseConnected: false });
  } catch (err: any) {
    console.error("[kundli-profiles GET]", err.message);
    return NextResponse.json({ error: "Failed to fetch saved kundlis" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { relation, name, gender, dob, tob, pob, moonSign, lagna } = body || {};

    if (!name || !dob) {
      return NextResponse.json({ error: "Name and birth date are required" }, { status: 400 });
    }

    await dbConnect();
    if (isDbConnected()) {
      const profile = await SavedKundliModel.create({
        userId,
        relation: relation || "Self",
        name,
        gender: gender || "male",
        dob,
        tob: tob || "12:00",
        pob: pob || "India",
        moonSign,
        lagna,
      });
      return NextResponse.json({ profile, success: true }, { status: 201 });
    }

    const list = memoryFallbackStore.kundliProfiles.get(userId) || [];
    const profile = {
      _id: `sk_${Date.now()}`,
      userId,
      relation: relation || "Self",
      name,
      gender: gender || "male",
      dob,
      tob: tob || "12:00",
      pob: pob || "India",
      moonSign,
      lagna,
      createdAt: new Date().toISOString(),
    };
    list.unshift(profile);
    memoryFallbackStore.kundliProfiles.set(userId, list.slice(0, 50));
    return NextResponse.json({ profile, success: true }, { status: 201 });
  } catch (err: any) {
    console.error("[kundli-profiles POST]", err.message);
    return NextResponse.json({ error: "Failed to save kundli" }, { status: 500 });
  }
}
