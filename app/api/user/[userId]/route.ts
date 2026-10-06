import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel, memoryFallbackStore } from "@/src/lib/db/models";

const cache = new Map<string, { data: any; at: number }>();
const TTL = 5 * 60 * 1000;

function getCached(id: string) {
  const e = cache.get(id);
  return e && Date.now() - e.at < TTL ? e.data : null;
}
function setCached(id: string, data: any) {
  cache.set(id, { data, at: Date.now() });
}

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

    const cached = getCached(userId);
    if (cached)
      return NextResponse.json({ user: cached, isDatabaseConnected: true, fromCache: true });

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
      const userObj = user.toObject();
      setCached(userId, userObj);
      return NextResponse.json({ user: userObj, isDatabaseConnected: true, fromCache: false });
    }

    const user = memoryFallbackStore.getUser(userId);
    setCached(userId, user);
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
        { returnDocument: "after", upsert: true }
      );
      cache.delete(userId);
      return NextResponse.json({ success: true, user });
    }

    const user = memoryFallbackStore.getUser(userId);
    Object.assign(user, sanitizedUpdates);
    cache.delete(userId);
    return NextResponse.json({ success: true, user });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
