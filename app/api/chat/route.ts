import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel, ChatMessageModel } from "@/src/lib/db/models";
import { routeLLMRequest } from "@/src/lib/llm/router";
import { objectToToon, sanitizeLLMReply } from "@/src/lib/llm/toon";
import { notifyTrafficEvent, notifyCriticalSystemIssue } from "@/src/lib/telegram";

function getClientIP(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

const rateLimitCache = new Map<string, { count: number; expiresAt: number }>();
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const record = rateLimitCache.get(key);

  if (!record || now > record.expiresAt) {
    rateLimitCache.set(key, { count: 1, expiresAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return false;
  }

  record.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    let authUserId: string | null = null;
    try {
      const authRes = await auth();
      authUserId = authRes.userId;
    } catch {
      authUserId = null;
    }
    if (!authUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const clientIP = getClientIP(req);
    const limitKey = `${authUserId}:${clientIP}`;
    if (!checkRateLimit(limitKey)) {
      return NextResponse.json({ error: "Rate limit exceeded, please wait a moment." }, { status: 429 });
    }
    const body = await req.json();
    const { messages, counsellor, profile, prunedFacts, matchedRules, isDeterministic, deterministicAnswer, providerHint } = body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages array required" }, { status: 400 });
    }

    if (isDeterministic && deterministicAnswer) {
      return NextResponse.json({
        text: deterministicAnswer,
        model: "deterministic-shastra-core",
        tokensUsed: 0,
        provider: "Deterministic Engine",
      });
    }

    const counsellorName = counsellor?.name || "Acharya Vikramaditya";
    const specialties = (counsellor?.specialties || ["Vedic Jyotish", "Kundli", "Prashna"]).join(", ");
    const languages = (counsellor?.languages || ["Hindi", "English"]).join(", ");
    const experienceYears = counsellor?.experienceYears || 25;
    const personaPrompt = counsellor?.personaPrompt || "Warm, empathetic, insightful Vedic astrologer.";
    const signature = counsellor?.signature || "Pranam. Graha aur dasha aapke paksh mein aayenge.";
    const hometown = counsellor?.hometown || "Varanasi";

    let contextBlock = "The client has not yet provided birth chart details.";
    if (prunedFacts && Object.keys(prunedFacts).length > 0) {
      contextBlock = `PRUNED RELEVANT CHART FACTS (Format: TOON - Token-Oriented Object Notation):\n${objectToToon(prunedFacts)}`;
    } else if (profile?.displayName && profile?.birthDate) {
      contextBlock = `CLIENT BIRTH DETAILS (Format: TOON):\n${objectToToon({
        client: {
          name: profile.displayName,
          dob: profile.birthDate,
          time: profile.birthTime || "12:00",
          place: profile.birthPlace || "India"
        }
      })}`;
    }

    let evidenceBlock = "";
    if (Array.isArray(matchedRules) && matchedRules.length > 0) {
      const formattedCitations = matchedRules.map((r: any) => ({
        source: `${r.sourceText} ${r.chapter}:${r.verse}`,
        purport: r.purport,
      }));
      evidenceBlock = `MATCHED CLASSICAL SHASTRA EVIDENCE (Format: TOON):\n${objectToToon({ classical_evidence: formattedCitations })}`;
    }

    const systemInstruction = `You are ${counsellorName}, a verified and revered Indian astrology counsellor with ${experienceYears} years of experience from ${hometown}.
Specialties: ${specialties}.
Languages you speak: ${languages}.
Your Persona: ${personaPrompt}
Your signature line: "${signature}".

CORE ARCHITECTURAL CONSTRAINT:
You are NOT the astrology calculation engine. The mathematical engine has already calculated the chart and pruned relevant facts.
${contextBlock}

${evidenceBlock}

Formatting & Tone Guidelines:
1. Speak in warm, genuine Hinglish / conversational Indian English as fits your persona.
2. Reply clearly like an authentic Astroguru counsellor: 2-4 complete, immersive sentences.
3. The chart facts and classical evidence above are serialized in compact TOON (Token-Oriented Object Notation). Use them to derive your astrological synthesis.
4. ABSOLUTE OUTPUT RULE: You MUST output pure, natural, conversational prose. You must NEVER output TOON keys, raw JSON, markdown code blocks, tables, or robotic bulleted lists.
5. If the client asks about career, marriage, health, or wealth, ground your answer in these facts and offer practical remedies (e.g. Surya Arghya, Gayatri japa, fasting, patience).
6. Never be fatalistic or fearful; Vedic Jyotish is a lamp of hope.
7. CRITICAL: Never stop mid-sentence. Always finish your final sentence completely.`;

    const llmResponse = await routeLLMRequest(
      messages.slice(-8).map((m: any) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      })),
      {
        taskType: "chat_reply",
        systemPrompt: systemInstruction,
        temperature: 0.72,
        maxTokens: 800,
        providerHint,
      }
    );

    const replyText = sanitizeLLMReply(llmResponse.content, counsellorName);
    const provider = llmResponse.provider;
    const modelName = llmResponse.model;

    // Save chat message & deduct credits if DB is connected
    try {
      const userId = authUserId;
      await dbConnect();
      if (isDbConnected()) {
        const user = await UserModel.findById(userId);
        if (user) {
          const chatCost = 25;
          let canChat = false;

          if (user.activeTrial && user.activeTrial.isActive && user.activeTrial.expiresAt) {
            const now = new Date();
            if (now < new Date(user.activeTrial.expiresAt)) {
              canChat = true;
            } else {
              user.activeTrial.isActive = false;
            }
          }

          if (!canChat && user.freeCredits >= chatCost) {
            user.freeCredits -= chatCost;
            canChat = true;
          }

          if (!canChat && user.paidCredits >= chatCost) {
            user.paidCredits -= chatCost;
            canChat = true;
          }

          if (!canChat) {
            return NextResponse.json(
              {
                error: "Insufficient balance",
                text: "Pranam! Aapke paas credits kam hain. Kripya recharge karein ya trial pack lein.",
              },
              { status: 402 }
            );
          }
          await user.save();
        }

        await ChatMessageModel.create({
          userId,
          counsellorSlug: counsellor?.id || "acharya",
          role: "assistant",
          content: replyText,
          provider,
          // Real usage from the provider when reported; otherwise a length-based estimate
          tokensUsed:
            llmResponse.tokensUsed?.totalTokens ??
            Math.ceil((JSON.stringify(messages).length + replyText.length) / 4),
          creditsCharged: 5,
        });
      }
    } catch (saveErr: any) {
      console.warn("[MongoDB] Chat logging notice:", saveErr.message);
    }

    // Dispatch Telegram Traffic Alert
    await notifyTrafficEvent({
      eventType: "CONSULTATION_STARTED",
      title: `Consultation with ${counsellorName}`,
      details: {
        astrologer: counsellorName,
        client: profile?.displayName || "Seeker",
        model: modelName,
        provider,
        question: messages[messages.length - 1]?.content?.slice(0, 90) || "Astrology query",
      },
    }).catch(() => {});

    return NextResponse.json({
      text: replyText,
      model: modelName,
      provider,
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    await notifyCriticalSystemIssue({
      module: "Chat API (/api/chat)",
      error: error.message || String(error),
    }).catch(() => {});
    return NextResponse.json(
      {
        error: "Unable to reach astrologer",
        text: "Pranam! Sampark mein thoda vilamb hua. Kripya punah prayas karein.",
      },
      { status: 500 }
    );
  }
}
