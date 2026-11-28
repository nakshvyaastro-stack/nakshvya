import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { requireAdmin } from "@/src/lib/auth/adminAuth";
import {
  getAstrologerChatThreads,
  getAstrologerChatTranscript,
} from "@/src/lib/admin/astrologerChats";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/astrologers/chats?slug=<slug>[&userId=<userId>]
 * Admin-only endpoint to inspect an astrologer's seeker chat threads and full transcripts.
 */
export async function GET(req: NextRequest) {
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const slug = req.nextUrl.searchParams.get("slug")?.trim();
    const userId = req.nextUrl.searchParams.get("userId")?.trim();

    if (!slug) {
      return NextResponse.json(
        { error: "Astrologer slug is required" },
        { status: 400 }
      );
    }

    const { isConnected } = await connectToDatabase();

    if (userId) {
      const { messages, userProfile } = await getAstrologerChatTranscript(
        slug,
        userId,
        isConnected
      );
      return NextResponse.json({
        status: "ok",
        slug,
        userId,
        messages,
        userProfile,
      });
    }

    const threads = await getAstrologerChatThreads(slug, isConnected);
    return NextResponse.json({
      status: "ok",
      slug,
      threads,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch astrologer chat logs" },
      { status: 500 }
    );
  }
}
