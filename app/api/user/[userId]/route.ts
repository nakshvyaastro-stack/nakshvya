import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel, memoryFallbackStore } from "@/src/lib/db/models";

const ALLOWED_FIELDS = [
  "displayName",
  "phoneNumber",
  "gender",
  "birthDate",
  "birthTime",
  "birthTimeUnknown",
  "birthPlace",
] as const;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    // Prevent IDOR: Users can only query their own profile
    if (authUserId !== userId) {
      return NextResponse.json({ error: "Forbidden: Cannot view another user's profile" }, { status: 403 });
    }

    await dbConnect();

    if (isDbConnected()) {
      let user = await UserModel.findById(userId);
      if (!user) {
        user = await UserModel.create({
          _id: userId,
          displayName: "Astro Seeker",
          gender: "other",
          birthDate: "2000-01-01",
          birthTime: "12:00",
          freeCredits: 150,
          paidCredits: 0,
        });
      }
      return NextResponse.json({ user: user.toObject(), isDatabaseConnected: true, fromCache: false });
    }

    const user = memoryFallbackStore.getUser(userId);
    return NextResponse.json({ user, isDatabaseConnected: false, fromCache: false });
  } catch (err: any) {
    console.error("User fetch error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId } = await params;

    // Prevent IDOR: Enforce identity match
    if (authUserId !== userId) {
      return NextResponse.json({ error: "Forbidden: Cannot edit another user's profile" }, { status: 403 });
    }

    await dbConnect();
    const rawUpdates = await request.json();

    // Whitelist editable fields
    const sanitizedUpdates: Record<string, any> = {};
    for (const key of ALLOWED_FIELDS) {
      if (key in rawUpdates && rawUpdates[key] !== undefined) {
        sanitizedUpdates[key] = rawUpdates[key];
      }
    }

    if (sanitizedUpdates.gender && !["male", "female", "other"].includes(sanitizedUpdates.gender)) {
      sanitizedUpdates.gender = "other";
    }

    const isComplete = Boolean(sanitizedUpdates.birthDate && sanitizedUpdates.birthPlace);
    if (isComplete) {
      sanitizedUpdates.isProfileComplete = true;
    }

    if (isDbConnected()) {
      const user = await UserModel.findByIdAndUpdate(
        userId,
        { $set: sanitizedUpdates },
        { new: true, upsert: true }
      );
      return NextResponse.json({ success: true, user });
    }

    const user = memoryFallbackStore.getUser(userId);
    Object.assign(user, sanitizedUpdates);
    return NextResponse.json({ success: true, user });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export const PATCH = POST;

