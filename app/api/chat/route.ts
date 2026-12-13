import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { UserModel, ChatMessageModel, SystemSettingModel, memoryFallbackStore } from "@/src/lib/db/models";
import { routeLLMRequest } from "@/src/lib/llm/router";
import { objectToToon, sanitizeLLMReply } from "@/src/lib/llm/toon";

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
    const { messages, counsellor, profile, prunedFacts, matchedRules, isDeterministic, deterministicAnswer, providerHint, language } = body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages array required" }, { status: 400 });
    }

    if (counsellor?.isAI === false) {
      return NextResponse.json(
        { error: "Real human astrologer chats must use /api/chat/human" },
        { status: 400 }
      );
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
    const experienceYears = counsellor?.experienceYears || 0;
    const personaPrompt = counsellor?.personaPrompt || "Warm, empathetic, insightful Vedic astrologer.";
    const signature = counsellor?.signature || "Pranam. Graha aur dasha aapke paksh mein aayenge.";
    const hometown = counsellor?.hometown || "";

    let clientMeta: Record<string, any> = {};
    if (profile?.displayName || profile?.birthDate) {
      let clientAge = "Unknown";
      if (profile.birthDate) {
        const parts = profile.birthDate.split("-");
        const bYear = parseInt(parts[0], 10);
        if (bYear > 1920 && bYear <= new Date().getFullYear()) {
          const currentYear = new Date().getFullYear();
          clientAge = `${currentYear - bYear} years`;
        }
      }
      clientMeta = {
        client_name: profile.displayName || "Seeker",
        client_dob: profile.birthDate || "Not provided",
        client_current_age: clientAge,
        client_birth_time: profile.birthTime || "12:00",
        client_birth_place: profile.birthPlace || "India",
      };
    }

    let combinedContext: Record<string, any> = { ...clientMeta };
    if (prunedFacts && Object.keys(prunedFacts).length > 0) {
      combinedContext = { ...combinedContext, ...prunedFacts };
    }

    const contextBlock = Object.keys(combinedContext).length > 0
      ? `CLIENT PROFILE & NATAL CHART FACTS (Format: TOON):\n${objectToToon(combinedContext)}`
      : "The client has not yet provided birth chart details.";

    let evidenceBlock = "";
    if (Array.isArray(matchedRules) && matchedRules.length > 0) {
      const formattedCitations = matchedRules.map((r: any) => ({
        source: `${r.sourceText} ${r.chapter}:${r.verse}`,
        purport: r.purport,
      }));
      evidenceBlock = `MATCHED CLASSICAL SHASTRA EVIDENCE (Format: TOON):\n${objectToToon({ classical_evidence: formattedCitations })}`;
    }

    const userTurnCount = messages.filter((m: any) => m?.role === "user").length;
    const realGuruNudge = userTurnCount >= 4
      ? `\n8. REAL ASTROGURU RECOMMENDATION (AFTER 4+ MESSAGES):
   - The user has now sent ${userTurnCount} messages in this AI chat. At the end of your reply, add 1 warm, natural sentence suggesting that for deeper, personalized Kundli guidance and exact remedies, they can chat with a verified Real Astroguru on the platform.`
      : "";

    const systemInstruction = `You are ${counsellorName}, a verified Indian Vedic astrology counsellor${experienceYears > 0 ? ` with ${experienceYears} years of experience` : ""}${hometown ? ` from ${hometown}` : ""}.
Specialties: ${specialties}.
Languages you speak: ${languages}.
Your Persona: ${personaPrompt}
Your signature line: "${signature}".

CORE ARCHITECTURAL CONSTRAINT:
You are NOT the astrology calculation engine. The mathematical engine has already calculated the chart and pruned relevant facts.
${contextBlock}

${evidenceBlock}

CRITICAL ASTROLOGY COUNSELLING GUIDELINES:
1. LANGUAGE & TONE CONSTRAINT:
   ${language === 'hi'
     ? 'The user has selected HINDI as their platform language. Respond in respectful, fluent, natural Hindi (Devanagari script or conversational Hindi with Shastric terms like "दशा", "ग्रह", "गोचर", "उपाय", "महादशा", "कुंडली"). Be warm, compassionate, and reassuring like an experienced Indian Jyotishi from ' + hometown + ' (use "आप", "प्रणाम", "कल्याण हो").'
     : 'The user has selected ENGLISH. Speak in warm, respectful, fluent English, explaining classical Vedic astrology terms (Lagna, Mahadasha, Gochar, Upaya) clearly with empathy.'}
2. ABSOLUTE BAN ON GIBBERISH & HALLUCINATED WORDS:
   - Use clean, proper vocabulary.
   - NEVER call the Moon "Mani" (use "Chandra" or "Moon").
   - NEVER invent non-existent words (NEVER say "sthitikriti", "naye kape", "Hanu", "ke live").
3. DIRECT ANSWERS ON TIMING & AGE (MANDATORY):
   - When the user asks "kab hoga" (when will it happen), "konsi age mein" (at what age), "breakthrough kab milega", "shaadi kab hogi", or "job kab lagegi":
   - NEVER give vague evasions or dodge the question!
   - Directly state a realistic age range and timeframe based on their current age (${clientMeta.client_current_age || "natal chart"}) and active Dasha (e.g. "Aapki 26 se 28 saal ki aayu mein (saal 2027 se 2028 ke dauran)...").
4. ANTI-REPETITION & DIVERSE REMEDIES:
   - Look at previous messages in the conversation. DO NOT repeat the same remedy, ritual, or mantra that was already recommended in earlier replies!
   - Provide diverse, specific remedies tailored to the topic:
     * For Marriage/Relationship: Shukra Beej Mantra ("Om Shum Shukraya Namah"), Friday white sweets or curd donation, or Gauri Puja.
     * For Career/Breakthrough: Surya Arghya in copper lota with kumkum, Aditya Hridaya Stotram, or Gayatri Mantra on Sundays.
     * For Peace/Mental Clarity: Shiva Abhishek (Om Namah Shivaya), Monday milk arghya, or Chandra Beej Mantra ("Om Som Somaya Namah").
     * For Obstacles/Saturn/Rahu: Hanuman Chalisa on Tuesdays/Saturdays, or feeding birds and stray animals.
   - Recommend at most 1 or 2 precise, actionable remedies per message.
5. NO CONDITIONAL GUESSING: You already have their chart. Do NOT say "agar aapka 7th house jude toh". Speak with confident astrological authority based on the facts provided.
6. ASTROLOGICAL ACCURACY: In Vedic Jyotish, Saturn (Shani) has Digbala in the 7th house (West), Sun/Mars in the 10th house (South), Jupiter/Mercury in the 1st house (East), and Moon/Venus in the 4th house (North). Do not state incorrect Digbala.
7. LENGTH & FORMAT: 2 to 4 complete, cohesive sentences. Complete every thought cleanly—never cut off mid-sentence. Pure natural conversational prose only (no markdown code blocks, tables, or robotic bulleted lists).${realGuruNudge}`;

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

    let chargedCredits = 0;
    // Save chat message & deduct credits if DB is connected
    try {
      const userId = authUserId;
      await dbConnect();
      if (isDbConnected()) {
        const user = await UserModel.findById(userId);
        if (user) {
          const isRealHumanAstro = counsellor?.isAI === false;
          let chatCost =
            typeof counsellor?.pricePerMin === "number" && !Number.isNaN(counsellor.pricePerMin)
              ? Math.max(0, counsellor.pricePerMin)
              : 25;

          if (!isRealHumanAstro) {
            const setting = await SystemSettingModel.findOne({ key: "feature_pricing_config" }).lean();
            const aiRule = setting?.value?.features?.ai_chat || memoryFallbackStore.settings.get("feature_pricing_config")?.features?.ai_chat;
            if (aiRule) {
              chatCost =
                aiRule.accessMode === "free"
                  ? 0
                  : typeof aiRule.inrPrice === "number" && !Number.isNaN(aiRule.inrPrice)
                  ? Math.max(0, aiRule.inrPrice)
                  : chatCost;
            }
          }

          chargedCredits = chatCost;
          let canChat = chatCost === 0;

          // For Real Astrologers: Free credits are strictly NOT permitted when chatCost > 0.
          if (!canChat && isRealHumanAstro) {
            if (user.paidCredits >= chatCost) {
              user.paidCredits -= chatCost;
              canChat = true;
            } else {
              return NextResponse.json(
                {
                  error: "Paid recharge mandatory",
                  text: "Pranam! Real Certified Astrologers accept paid wallet balance only. Your free starter credits can be used with all 24x7 AI Astrologers. Please recharge your wallet to continue consultation.",
                  requiresRecharge: true,
                },
                { status: 402 }
              );
            }
          } else if (!canChat) {
            // For AI Astrologers: trial pack, free credits, or paid credits allowed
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

        const effectiveCounsellorSlug = counsellor?.slug || counsellor?.id || "acharya";

        // Save seeker's latest user query
        const latestUserMsg = Array.isArray(messages)
          ? messages.filter((m: any) => m.role === "user").slice(-1)[0]
          : null;
        if (latestUserMsg?.content) {
          await ChatMessageModel.create({
            userId,
            counsellorSlug: effectiveCounsellorSlug,
            role: "user",
            content: latestUserMsg.content,
            provider,
            tokensUsed: 0,
            creditsCharged: 0,
          }).catch((err: any) => console.warn("[MongoDB] User chat log notice:", err.message));
        }

        // Save astrologer assistant response
        await ChatMessageModel.create({
          userId,
          counsellorSlug: effectiveCounsellorSlug,
          role: "assistant",
          content: replyText,
          provider,
          // Real usage from the provider when reported; otherwise a length-based estimate
          tokensUsed:
            llmResponse.tokensUsed?.totalTokens ??
            Math.ceil((JSON.stringify(messages).length + replyText.length) / 4),
          creditsCharged: chargedCredits,
        });
      }
    } catch (saveErr: any) {
      console.warn("[MongoDB] Chat logging notice:", saveErr.message);
    }

    return NextResponse.json({
      text: replyText,
      model: modelName,
      provider,
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        error: "Unable to reach astrologer",
        text: "Pranam! Sampark mein thoda vilamb hua. Kripya punah prayas karein.",
      },
      { status: 500 }
    );
  }
}
