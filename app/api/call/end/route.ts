import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { CallSessionModel } from "@/src/lib/db/models";

export async function POST(req: NextRequest) {
  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { sessionId, transcript = [] } = await req.json();
    await dbConnect();
    if (sessionId && isDbConnected()) {
      await CallSessionModel.findOneAndUpdate(
        { _id: sessionId, userId: authUserId },
        {
          $set: {
            endTime: new Date(),
            status: "completed",
            transcript,
          },
        }
      );
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
