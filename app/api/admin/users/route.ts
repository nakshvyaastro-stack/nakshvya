import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { UserModel, memoryFallbackStore } from "@/src/lib/db/models";
import { requireAdmin } from "@/src/lib/auth/adminAuth";

export async function GET(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const dbUsers = await UserModel.find().sort({ createdAt: -1 }).limit(100).lean();
      if (dbUsers && dbUsers.length > 0) {
        return NextResponse.json({ status: "ok", users: dbUsers });
      }
    }

    // In-memory fallback
    const memUsers = Array.from(memoryFallbackStore.users.values());
    if (memUsers.length === 0) {
      const demoUsers = [
        {
          _id: "user_rahul_101",
          displayName: "Rahul Sharma",
          phoneNumber: "+91 98234 11223",
          gender: "male",
          birthDate: "1998-05-15",
          birthTime: "14:30",
          birthPlace: "New Delhi, India",
          freeCredits: 120,
          paidCredits: 250,
          claimStreak: 3,
          createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
        },
        {
          _id: "user_priya_202",
          displayName: "Priya Patel",
          phoneNumber: "+91 98711 55667",
          gender: "female",
          birthDate: "1995-11-20",
          birthTime: "09:15",
          birthPlace: "Mumbai, India",
          freeCredits: 80,
          paidCredits: 500,
          claimStreak: 5,
          createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
      ];
      demoUsers.forEach((u) => memoryFallbackStore.users.set(u._id, u));
      return NextResponse.json({ status: "ok", users: demoUsers });
    }

    return NextResponse.json({ status: "ok", users: memUsers });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const { userId, amount, action } = body;

    if (!userId || typeof amount !== "number") {
      return NextResponse.json({ error: "userId and numeric amount are required" }, { status: 400 });
    }

    const { isConnected } = await connectToDatabase();
    const delta = action === "deduct" ? -Math.abs(amount) : Math.abs(amount);

    if (isConnected) {
      const user = await UserModel.findById(userId);
      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      user.paidCredits = Math.max(0, (user.paidCredits || 0) + delta);
      await user.save();

      return NextResponse.json({
        status: "ok",
        message: `Successfully updated credits by ${delta}`,
        paidCredits: user.paidCredits,
      });
    }

    // In-memory fallback
    const user = memoryFallbackStore.users.get(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found in memory" }, { status: 404 });
    }

    user.paidCredits = Math.max(0, (user.paidCredits || 0) + delta);
    memoryFallbackStore.users.set(userId, user);

    return NextResponse.json({
      status: "ok",
      message: `Updated in-memory credits by ${delta}`,
      paidCredits: user.paidCredits,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to adjust credits" },
      { status: 500 }
    );
  }
}
