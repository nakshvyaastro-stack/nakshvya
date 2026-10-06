import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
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

export async function POST(req: NextRequest) {
  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const userId = authUserId;

    // Strict Field Whitelisting: Defend against mass assignment
    const sanitizedUpdates: Record<string, any> = {};
    for (const key of ALLOWED_FIELDS) {
      if (key in body && body[key] !== undefined) {
        sanitizedUpdates[key] = body[key];
      }
    }

    if (sanitizedUpdates.gender && !["male", "female", "other"].includes(sanitizedUpdates.gender)) {
      sanitizedUpdates.gender = "other";
    }

    const isComplete = Boolean(sanitizedUpdates.birthDate && sanitizedUpdates.birthPlace);
    if (isComplete) {
      sanitizedUpdates.isProfileComplete = true;
    }

    await dbConnect();
    if (isDbConnected()) {
      const user = await UserModel.findByIdAndUpdate(
        userId,
        { $set: sanitizedUpdates },
        { returnDocument: "after", upsert: true }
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
