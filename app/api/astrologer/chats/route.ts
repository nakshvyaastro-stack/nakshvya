import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { ChatMessageModel, UserModel, memoryFallbackStore } from "@/src/lib/db/models";
import { requireAstrologer } from "@/src/lib/auth/astrologerAuth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    const userId = req.nextUrl.searchParams.get("userId");

    if (!slug) {
      return NextResponse.json({ error: "slug is required" }, { status: 400 });
    }

    // Cryptographic Session Verification (Only the authenticated astrologer or admin can access)
    const authErr = await requireAstrologer(req, slug);
    if (authErr) return authErr;

    const { isConnected } = await connectToDatabase();

    // 1. If specific userId requested, return full thread
    if (userId) {
      let messages: any[] = [];
      let userProfile: any = null;

      if (isConnected) {
        messages = await ChatMessageModel.find({
          counsellorSlug: slug,
          userId,
        })
          .sort({ timestamp: 1 })
          .lean();

        userProfile = await UserModel.findById(userId).lean();
      }

      if (!isConnected || messages.length === 0) {
        // In-memory fallback
        messages = (memoryFallbackStore.chats || []).filter(
          (m: any) => m.counsellorSlug === slug && m.userId === userId
        );
        userProfile = memoryFallbackStore.users.get(userId);
      }

      const kundliMsg = messages.find((m: any) => m.intentLabel === "kundli_card");
      let parsedCard: any = null;
      if (kundliMsg?.content) {
        try {
          parsedCard = JSON.parse(kundliMsg.content);
        } catch {
          parsedCard = null;
        }
      }

      const resolvedProfile =
        userProfile || parsedCard
          ? {
              displayName: userProfile?.displayName || parsedCard?.name || "Seeker",
              phoneNumber: userProfile?.phoneNumber,
              gender: userProfile?.gender || parsedCard?.gender,
              birthDate: userProfile?.birthDate || parsedCard?.birthDate,
              birthTime: userProfile?.birthTime || parsedCard?.birthTime,
              birthPlace: userProfile?.birthPlace || parsedCard?.birthPlace,
            }
          : null;

      return NextResponse.json({
        status: "ok",
        messages,
        userProfile: resolvedProfile,
      });
    }

    // 2. Otherwise return conversation threads list
    let threads: any[] = [];

    if (isConnected) {
      const distinctUsers = await ChatMessageModel.distinct("userId", {
        counsellorSlug: slug,
      });

      for (const uId of distinctUsers) {
        const lastMsg = await ChatMessageModel.findOne({
          counsellorSlug: slug,
          userId: uId,
        })
          .sort({ timestamp: -1 })
          .lean();

        const count = await ChatMessageModel.countDocuments({
          counsellorSlug: slug,
          userId: uId,
        });

        const user = await UserModel.findById(uId).lean();
        const kundliCardMsg = await ChatMessageModel.findOne({
          counsellorSlug: slug,
          userId: uId,
          intentLabel: "kundli_card",
        }).lean();
        let cardData: any = null;
        if (kundliCardMsg?.content) {
          try {
            cardData = JSON.parse(kundliCardMsg.content);
          } catch {
            cardData = null;
          }
        }

        const previewText =
          lastMsg?.intentLabel === "kundli_card"
            ? "📋 Shared Kundali & Birth Details"
            : lastMsg?.content || "";

        threads.push({
          userId: uId,
          displayName: user?.displayName || cardData?.name || "Seeker " + uId.slice(-4),
          phoneNumber: user?.phoneNumber || "",
          birthDate: user?.birthDate || cardData?.birthDate || "",
          birthTime: user?.birthTime || cardData?.birthTime || "",
          birthPlace: user?.birthPlace || cardData?.birthPlace || "",
          lastMessage: previewText,
          lastMessageTime: lastMsg?.timestamp || new Date(),
          lastMessageRole: lastMsg?.role || "user",
          messageCount: count,
        });
      }
    }

    if (!isConnected || threads.length === 0) {
      // Memory fallback threads
      const memChats = (memoryFallbackStore.chats || []).filter(
        (m: any) => m.counsellorSlug === slug
      );

      const userMap = new Map<string, any[]>();
      memChats.forEach((c: any) => {
        if (!userMap.has(c.userId)) userMap.set(c.userId, []);
        userMap.get(c.userId)!.push(c);
      });

      userMap.forEach((msgs, uId) => {
        const sorted = msgs.sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        const user = memoryFallbackStore.users.get(uId);
        const cardMsg = sorted.find((m: any) => m.intentLabel === "kundli_card");
        let cardData: any = null;
        if (cardMsg?.content) {
          try {
            cardData = JSON.parse(cardMsg.content);
          } catch {
            cardData = null;
          }
        }
        const previewText =
          sorted[0]?.intentLabel === "kundli_card"
            ? "📋 Shared Kundali & Birth Details"
            : sorted[0]?.content || "";
        threads.push({
          userId: uId,
          displayName: user?.displayName || cardData?.name || "Seeker " + uId.slice(-4),
          phoneNumber: user?.phoneNumber || "",
          birthDate: user?.birthDate || cardData?.birthDate || "",
          birthTime: user?.birthTime || cardData?.birthTime || "",
          birthPlace: user?.birthPlace || cardData?.birthPlace || "",
          lastMessage: previewText,
          lastMessageTime: sorted[0]?.timestamp || new Date(),
          lastMessageRole: sorted[0]?.role || "user",
          messageCount: sorted.length,
        });
      });
    }

    // Sort threads by most recent message
    threads.sort(
      (a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );

    return NextResponse.json({ status: "ok", threads });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch astrologer chats" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, userId, message } = body;

    if (!slug || !userId || !message?.trim()) {
      return NextResponse.json(
        { error: "slug, userId, and non-empty message are required" },
        { status: 400 }
      );
    }

    // Cryptographic Session Verification
    const authErr = await requireAstrologer(req, slug);
    if (authErr) return authErr;

    const { isConnected } = await connectToDatabase();
    const now = new Date();

    const newMsg = {
      userId,
      counsellorSlug: slug,
      role: "assistant" as const,
      content: message.trim(),
      provider: "Verified Human Astrologer",
      tokensUsed: 0,
      creditsCharged: 0,
      timestamp: now,
    };

    if (isConnected) {
      const created = await ChatMessageModel.create(newMsg);
      return NextResponse.json({ status: "ok", message: created });
    }

    // In-memory fallback
    memoryFallbackStore.chats.push(newMsg);
    return NextResponse.json({ status: "ok", message: newMsg });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to send message" },
      { status: 500 }
    );
  }
}
