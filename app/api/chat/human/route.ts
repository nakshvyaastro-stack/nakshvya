import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import {
  AstrologerModel,
  ChatMessageModel,
  UserModel,
  memoryFallbackStore,
} from "@/src/lib/db/models";
import { sendPushToAstrologer } from "@/src/lib/notifications/webPush";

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
    const msgType = typeof body?.type === "string" ? body.type.trim() : "text";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!slug || (!message && msgType !== "kundli_card")) {
      return NextResponse.json(
        { error: "slug and non-empty message are required" },
        { status: 400 }
      );
    }

    await dbConnect();
    const isConn = isDbConnected();

    // Handle automatic Kundali & Birth Details card on first chat (free, no credit deduction, idempotent)
    if (msgType === "kundli_card") {
      const kp = body?.kundliProfile || {};
      const cardPayload = {
        name: typeof kp.name === "string" && kp.name.trim() ? kp.name.trim() : "Seeker",
        birthDate: typeof kp.birthDate === "string" ? kp.birthDate.trim() : "",
        birthTime: typeof kp.birthTime === "string" ? kp.birthTime.trim() : "",
        birthPlace: typeof kp.birthPlace === "string" ? kp.birthPlace.trim() : "",
        gender: typeof kp.gender === "string" ? kp.gender.trim() : "",
      };

      if (isConn) {
        const existingCard = await ChatMessageModel.findOne({
          userId,
          counsellorSlug: slug,
          intentLabel: "kundli_card",
        }).lean();

        if (existingCard) {
          return NextResponse.json({ status: "ok", mode: "human", alreadySent: true });
        }

        // Ensure UserModel has birth details synced if missing
        if (cardPayload.birthDate || cardPayload.birthPlace) {
          await UserModel.updateOne(
            { _id: userId },
            {
              $set: {
                ...(cardPayload.name !== "Seeker" ? { displayName: cardPayload.name } : {}),
                ...(cardPayload.birthDate ? { birthDate: cardPayload.birthDate } : {}),
                ...(cardPayload.birthTime ? { birthTime: cardPayload.birthTime } : {}),
                ...(cardPayload.birthPlace ? { birthPlace: cardPayload.birthPlace } : {}),
                ...(cardPayload.gender ? { gender: cardPayload.gender } : {}),
              },
            }
          ).catch(() => {});
        }

        await ChatMessageModel.create({
          userId,
          counsellorSlug: slug,
          role: "user",
          content: JSON.stringify(cardPayload),
          intentLabel: "kundli_card",
          provider: "Seeker Kundali Card",
          tokensUsed: 0,
          creditsCharged: 0,
          timestamp: new Date(),
        });
      } else {
        const existingCard = (memoryFallbackStore.chats || []).find(
          (m: any) =>
            m.userId === userId &&
            m.counsellorSlug === slug &&
            m.intentLabel === "kundli_card"
        );
        if (existingCard) {
          return NextResponse.json({ status: "ok", mode: "human", alreadySent: true });
        }
        memoryFallbackStore.chats.push({
          userId,
          counsellorSlug: slug,
          role: "user",
          content: JSON.stringify(cardPayload),
          intentLabel: "kundli_card",
          provider: "Seeker Kundali Card",
          tokensUsed: 0,
          creditsCharged: 0,
          timestamp: new Date(),
        });
      }

      sendPushToAstrologer(
        { slug },
        {
          title: `New Kundali Inquiry from ${cardPayload.name}`,
          body: "A seeker just shared their birth chart for consultation.",
          url: "/astrologer",
          tag: `chat-${userId}`,
          userId,
        }
      ).catch(() => {});

      return NextResponse.json({
        status: "ok",
        mode: "human",
        creditsCharged: 0,
        kundliCardSent: true,
      });
    }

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

    sendPushToAstrologer(
      { slug },
      {
        title: "New Seeker Message",
        body: message.length > 90 ? `${message.slice(0, 87)}...` : message,
        url: "/astrologer",
        tag: `chat-${userId}`,
        userId,
      }
    ).catch(() => {});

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
