import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import {
  AstrologerModel,
  ChatMessageModel,
  UserModel,
  memoryFallbackStore,
} from "@/src/lib/db/models";

export const dynamic = "force-dynamic";

/**
 * GET /api/chat/human?slug=<astrologerSlug>
 * Authenticated seeker polls for real human astrologer replies.
 */
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const slug = req.nextUrl.searchParams.get("slug")?.trim();
    if (!slug) {
      return NextResponse.json({ error: "slug is required" }, { status: 400 });
    }

    await dbConnect();
    let messages: any[] = [];

    if (isDbConnected()) {
      messages = await ChatMessageModel.find({
        counsellorSlug: slug,
        userId,
      })
        .sort({ timestamp: 1 })
        .limit(300)
        .lean();
    } else {
      messages = (memoryFallbackStore.chats || [])
        .filter((m: any) => m.counsellorSlug === slug && m.userId === userId)
        .sort(
          (a: any, b: any) =>
            new Date(a.timestamp || 0).getTime() -
            new Date(b.timestamp || 0).getTime()
        );
    }

    return NextResponse.json({ status: "ok", messages });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/chat/human
 * Sends a seeker's message directly to a Real Human Astrologer (NO AI/LLM reply).
 * Deducts paidCredits ONLY if the astrologer's pricePerMin > 0.
 */
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!slug || !message) {
      return NextResponse.json(
        { error: "slug and non-empty message are required" },
        { status: 400 }
      );
    }

    await dbConnect();
    const isConn = isDbConnected();

    // Look up authoritative pricePerMin from DB/memory (never trust client price)
    let astroPrice =
      typeof body?.pricePerMin === "number" && !Number.isNaN(body.pricePerMin)
        ? Math.max(0, body.pricePerMin)
        : 25;

    if (isConn) {
      const astro = await AstrologerModel.findOne({ slug })
        .select("pricePerMin")
        .lean();
      if (astro && typeof (astro as any).pricePerMin === "number") {
        astroPrice = Math.max(0, (astro as any).pricePerMin);
      }
    } else {
      const memAstro = memoryFallbackStore.astrologers.get(slug);
      if (memAstro && typeof memAstro.pricePerMin === "number") {
        astroPrice = Math.max(0, memAstro.pricePerMin);
      }
    }

    // Deduct paidCredits strictly when astroPrice > 0
    if (astroPrice > 0) {
      if (isConn) {
        const user = await UserModel.findById(userId);
        if (!user || (user.paidCredits || 0) < astroPrice) {
          return NextResponse.json(
            { error: "Insufficient paid balance", requiresRecharge: true },
            { status: 402 }
          );
        }
        user.paidCredits -= astroPrice;
        await user.save();
      } else {
        const memUser = memoryFallbackStore.getUser(userId);
        if ((memUser.paidCredits || 0) < astroPrice) {
          return NextResponse.json(
            { error: "Insufficient paid balance", requiresRecharge: true },
            { status: 402 }
          );
        }
        memUser.paidCredits -= astroPrice;
      }
    }

    const now = new Date();
    const newMsg = {
      userId,
      counsellorSlug: slug,
      role: "user" as const,
      content: message,
      provider: "Human Consultation Queue",
      tokensUsed: 0,
      creditsCharged: astroPrice,
      timestamp: now,
    };

    if (isConn) {
      await ChatMessageModel.create(newMsg);
    } else {
      memoryFallbackStore.chats.push(newMsg);
    }

    return NextResponse.json({
      status: "ok",
      mode: "human",
      creditsCharged: astroPrice,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to send message" },
      { status: 500 }
    );
  }
}
