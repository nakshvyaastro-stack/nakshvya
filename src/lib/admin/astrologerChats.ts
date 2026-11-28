import {
  ChatMessageModel,
  UserModel,
  memoryFallbackStore,
} from "@/src/lib/db/models";

export interface AstrologerChatStats {
  totalChats: number;
  totalMessages: number;
  lastChatAt: string | null;
}

export interface AdminChatThread {
  userId: string;
  displayName: string;
  phoneNumber: string;
  birthDate: string;
  birthPlace: string;
  lastMessage: string;
  lastMessageTime: string;
  lastMessageRole: string;
  messageCount: number;
  assistantReplyCount: number;
  creditsCharged: number;
}

export interface AdminChatTranscriptMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  provider: string;
  tokensUsed: number;
  creditsCharged: number;
  timestamp: string;
}

export interface AdminChatUserProfile {
  userId: string;
  displayName: string;
  phoneNumber: string;
  gender: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
}

/**
 * Pure helper: aggregates per-astrologer chat counts from raw message records.
 */
export function aggregateChatStatsFromMessages(
  messages: Array<{
    counsellorSlug?: string;
    userId?: string;
    timestamp?: Date | string;
  }>
): Map<string, AstrologerChatStats> {
  const bySlug = new Map<
    string,
    { users: Set<string>; totalMessages: number; lastMs: number }
  >();

  for (const msg of messages) {
    const slug = msg.counsellorSlug;
    if (!slug) continue;

    let entry = bySlug.get(slug);
    if (!entry) {
      entry = { users: new Set<string>(), totalMessages: 0, lastMs: 0 };
      bySlug.set(slug, entry);
    }

    if (msg.userId) {
      entry.users.add(String(msg.userId));
    }
    entry.totalMessages += 1;

    const ts = msg.timestamp ? new Date(msg.timestamp).getTime() : 0;
    if (Number.isFinite(ts) && ts > entry.lastMs) {
      entry.lastMs = ts;
    }
  }

  const result = new Map<string, AstrologerChatStats>();
  bySlug.forEach((val, slug) => {
    result.set(slug, {
      totalChats: val.users.size,
      totalMessages: val.totalMessages,
      lastChatAt: val.lastMs > 0 ? new Date(val.lastMs).toISOString() : null,
    });
  });

  return result;
}

/**
 * Pure helper: builds sorted conversation threads for one astrologer from raw messages.
 */
export function buildThreadsFromMessages(
  slug: string,
  messages: Array<{
    counsellorSlug?: string;
    userId?: string;
    role?: string;
    content?: string;
    creditsCharged?: number;
    timestamp?: Date | string;
  }>,
  usersLookup: Map<string, any>
): AdminChatThread[] {
  const byUser = new Map<string, typeof messages>();

  for (const msg of messages) {
    if (msg.counsellorSlug !== slug || !msg.userId) continue;
    const uId = String(msg.userId);
    const arr = byUser.get(uId) || [];
    arr.push(msg);
    byUser.set(uId, arr);
  }

  const threads: AdminChatThread[] = [];
  byUser.forEach((msgs, userId) => {
    const sorted = [...msgs].sort(
      (a, b) =>
        new Date(b.timestamp || 0).getTime() -
        new Date(a.timestamp || 0).getTime()
    );
    const latest = sorted[0];
    const user = usersLookup.get(userId);
    const assistantReplyCount = msgs.filter((m) => m.role === "assistant").length;
    const creditsCharged = msgs.reduce(
      (sum, m) => sum + (Number(m.creditsCharged) || 0),
      0
    );

    threads.push({
      userId,
      displayName: user?.displayName || `Seeker ${userId.slice(-4)}`,
      phoneNumber: user?.phoneNumber || "",
      birthDate: user?.birthDate || "",
      birthPlace: user?.birthPlace || "",
      lastMessage: latest?.content || "",
      lastMessageTime: latest?.timestamp
        ? new Date(latest.timestamp).toISOString()
        : new Date().toISOString(),
      lastMessageRole: latest?.role || "user",
      messageCount: msgs.length,
      assistantReplyCount,
      creditsCharged,
    });
  });

  threads.sort(
    (a, b) =>
      new Date(b.lastMessageTime).getTime() -
      new Date(a.lastMessageTime).getTime()
  );

  return threads;
}

/**
 * Fetches per-astrologer chat summary map (MongoDB when connected, memory fallback otherwise).
 */
export async function getAstrologerChatStatsMap(
  isConnected: boolean
): Promise<Map<string, AstrologerChatStats>> {
  if (isConnected) {
    const rows = await ChatMessageModel.aggregate([
      {
        $group: {
          _id: "$counsellorSlug",
          users: { $addToSet: "$userId" },
          totalMessages: { $sum: 1 },
          lastChatAt: { $max: "$timestamp" },
        },
      },
    ]);

    const result = new Map<string, AstrologerChatStats>();
    for (const row of rows) {
      if (!row._id) continue;
      result.set(String(row._id), {
        totalChats: Array.isArray(row.users) ? row.users.length : 0,
        totalMessages: Number(row.totalMessages) || 0,
        lastChatAt: row.lastChatAt
          ? new Date(row.lastChatAt).toISOString()
          : null,
      });
    }
    return result;
  }

  return aggregateChatStatsFromMessages(memoryFallbackStore.chats || []);
}

/**
 * Fetches all seeker conversation threads for an astrologer.
 */
export async function getAstrologerChatThreads(
  slug: string,
  isConnected: boolean
): Promise<AdminChatThread[]> {
  if (isConnected) {
    const grouped = await ChatMessageModel.aggregate([
      { $match: { counsellorSlug: slug } },
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: "$userId",
          lastMessage: { $first: "$content" },
          lastMessageTime: { $first: "$timestamp" },
          lastMessageRole: { $first: "$role" },
          messageCount: { $sum: 1 },
          assistantReplyCount: {
            $sum: { $cond: [{ $eq: ["$role", "assistant"] }, 1, 0] },
          },
          creditsCharged: { $sum: { $ifNull: ["$creditsCharged", 0] } },
        },
      },
      { $sort: { lastMessageTime: -1 } },
      { $limit: 200 },
    ]);

    const userIds = grouped.map((g) => String(g._id)).filter(Boolean);
    const users =
      userIds.length > 0
        ? await UserModel.find({ _id: { $in: userIds } })
            .select("displayName phoneNumber birthDate birthPlace")
            .lean()
        : [];

    const userMap = new Map<string, any>(
      users.map((u: any) => [String(u._id), u])
    );

    return grouped.map((g) => {
      const uId = String(g._id);
      const user = userMap.get(uId);
      return {
        userId: uId,
        displayName: user?.displayName || `Seeker ${uId.slice(-4)}`,
        phoneNumber: user?.phoneNumber || "",
        birthDate: user?.birthDate || "",
        birthPlace: user?.birthPlace || "",
        lastMessage: g.lastMessage || "",
        lastMessageTime: g.lastMessageTime
          ? new Date(g.lastMessageTime).toISOString()
          : new Date().toISOString(),
        lastMessageRole: g.lastMessageRole || "user",
        messageCount: Number(g.messageCount) || 0,
        assistantReplyCount: Number(g.assistantReplyCount) || 0,
        creditsCharged: Number(g.creditsCharged) || 0,
      };
    });
  }

  return buildThreadsFromMessages(
    slug,
    memoryFallbackStore.chats || [],
    memoryFallbackStore.users
  );
}

/**
 * Fetches full chronological chat transcript between an astrologer and a specific seeker.
 */
export async function getAstrologerChatTranscript(
  slug: string,
  userId: string,
  isConnected: boolean
): Promise<{
  messages: AdminChatTranscriptMessage[];
  userProfile: AdminChatUserProfile | null;
}> {
  let rawMessages: any[] = [];
  let userDoc: any = null;

  if (isConnected) {
    rawMessages = await ChatMessageModel.find({
      counsellorSlug: slug,
      userId,
    })
      .sort({ timestamp: 1 })
      .limit(500)
      .lean();

    userDoc = await UserModel.findById(userId)
      .select("displayName phoneNumber gender birthDate birthTime birthPlace")
      .lean();
  } else {
    rawMessages = (memoryFallbackStore.chats || [])
      .filter((m: any) => m.counsellorSlug === slug && m.userId === userId)
      .sort(
        (a: any, b: any) =>
          new Date(a.timestamp || 0).getTime() -
          new Date(b.timestamp || 0).getTime()
      );
    userDoc = memoryFallbackStore.users.get(userId) || null;
  }

  const messages: AdminChatTranscriptMessage[] = rawMessages.map(
    (m: any, idx: number) => ({
      id: m._id ? String(m._id) : `msg_${idx}`,
      role:
        m.role === "assistant" || m.role === "system" ? m.role : "user",
      content: String(m.content || ""),
      provider: String(m.provider || "Unknown"),
      tokensUsed: Number(m.tokensUsed) || 0,
      creditsCharged: Number(m.creditsCharged) || 0,
      timestamp: m.timestamp
        ? new Date(m.timestamp).toISOString()
        : new Date().toISOString(),
    })
  );

  const userProfile: AdminChatUserProfile | null = userDoc
    ? {
        userId,
        displayName: userDoc.displayName || `Seeker ${userId.slice(-4)}`,
        phoneNumber: userDoc.phoneNumber || "",
        gender: userDoc.gender || "",
        birthDate: userDoc.birthDate || "",
        birthTime: userDoc.birthTime || "",
        birthPlace: userDoc.birthPlace || "",
      }
    : null;

  return { messages, userProfile };
}
