import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { CallSessionModel, ChatMessageModel, memoryFallbackStore } from "@/src/lib/db/models";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";

/**
 * GET /api/user/sessions → the signed-in user's REAL consultation history:
 * completed voice-call sessions + chat activity grouped per astrologer.
 */
function portraitFor(slug: string): string {
  return SEED_COUNSELLORS.find((c) => c.slug === slug)?.portrait || "/logo.png";
}

function nameFor(slug: string): string {
  return SEED_COUNSELLORS.find((c) => c.slug === slug)?.name || "Nakshvya AI";
}

export async function GET(_req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();
    if (isDbConnected()) {
      const calls = await CallSessionModel.find({ userId, status: { $ne: "active" } })
        .sort({ startTime: -1 })
        .limit(50)
        .lean();

      // Group chat messages into one row per counsellor (most recent activity + totals)
      const chatGroups = await ChatMessageModel.aggregate([
        { $match: { userId, role: { $in: ["user", "assistant"] } } },
        {
          $group: {
            _id: "$counsellorSlug",
            messages: { $sum: 1 },
            credits: { $sum: "$creditsCharged" },
            lastAt: { $max: "$timestamp" },
          },
        },
        { $sort: { lastAt: -1 } },
        { $limit: 25 },
      ]);

      const sessions = [
        ...calls.map((c: any) => ({
          id: String(c._id),
          type: "call" as const,
          counsellorName: nameFor(c.counsellorSlug),
          counsellorSlug: c.counsellorSlug,
          counsellorPortrait: portraitFor(c.counsellorSlug),
          date: new Date(c.startTime).toLocaleString("en-IN", {
            day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
          }),
          durationMinutes: Math.max(1, Math.round((c.durationSeconds || 0) / 60)),
          amountCharged: c.totalDeducted || 0,
          status: c.status === "completed" ? ("completed" as const) : ("interrupted" as const),
        })),
        ...chatGroups.map((g: any) => ({
          id: `chat_${g._id}`,
          type: "chat" as const,
          counsellorName: nameFor(g._id),
          counsellorSlug: g._id,
          counsellorPortrait: portraitFor(g._id),
          date: g.lastAt
            ? new Date(g.lastAt).toLocaleString("en-IN", {
                day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
              })
            : "-",
          durationMinutes: g.messages,
          amountCharged: g.credits || 0,
          status: "completed" as const,
        })),
      ].sort((a, b) => (a.date < b.date ? 1 : -1));

      return NextResponse.json({ sessions, isDatabaseConnected: true });
    }

    // In-memory fallback: derive chat activity from the local store
    const calls = memoryFallbackStore.calls.filter((c: any) => c.userId === userId);
    const chats = memoryFallbackStore.chats.filter((m: any) => m.userId === userId);
    const bySlug = new Map<string, { messages: number; credits: number; lastAt: string }>();
    chats.forEach((m: any) => {
      const cur = bySlug.get(m.counsellorSlug) || { messages: 0, credits: 0, lastAt: m.timestamp || "" };
      bySlug.set(m.counsellorSlug, {
        messages: cur.messages + 1,
        credits: cur.credits + (m.creditsCharged || 0),
        lastAt: (m.timestamp || "") > cur.lastAt ? m.timestamp : cur.lastAt,
      });
    });

    const sessions = [
      ...calls.map((c: any) => ({
        id: String(c.id || c._id),
        type: "call" as const,
        counsellorName: nameFor(c.counsellorSlug),
        counsellorSlug: c.counsellorSlug,
        counsellorPortrait: portraitFor(c.counsellorSlug),
        date: c.date || "-",
        durationMinutes: c.durationMinutes ?? 1,
        amountCharged: c.totalDeducted ?? 0,
        status: "completed" as const,
      })),
      ...Array.from(bySlug.entries()).map(([slug, v]) => ({
        id: `chat_${slug}`,
        type: "chat" as const,
        counsellorName: nameFor(slug),
        counsellorSlug: slug,
        counsellorPortrait: portraitFor(slug),
        date: v.lastAt || "-",
        durationMinutes: v.messages,
        amountCharged: v.credits,
        status: "completed" as const,
      })),
    ];

    return NextResponse.json({ sessions, isDatabaseConnected: false });
  } catch (err: any) {
    console.error("[user/sessions GET]", err.message);
    return NextResponse.json({ error: "Failed to fetch session history" }, { status: 500 });
  }
}
