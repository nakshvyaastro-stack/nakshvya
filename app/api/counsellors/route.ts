import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, Document, Model } from "mongoose";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { AstrologerModel, SystemSettingModel, memoryFallbackStore } from "@/src/lib/db/models";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";

export const dynamic = "force-dynamic";

interface ICounsellorDoc extends Document {
  slug: string;
  doc: Record<string, any>;
}

const CounsellorSchema = new Schema<ICounsellorDoc>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    doc: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, strict: false }
);

const CounsellorModel: Model<ICounsellorDoc> =
  (mongoose.models.CounsellorDoc as Model<ICounsellorDoc>) ||
  mongoose.model<ICounsellorDoc>("CounsellorDoc", CounsellorSchema);

async function seedIfEmpty() {
  const count = await CounsellorModel.estimatedDocumentCount();
  if (count === 0) {
    await CounsellorModel.insertMany(
      SEED_COUNSELLORS.map((c) => ({ slug: c.slug, doc: c })),
      { ordered: false }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category");
    const typeFilter = req.nextUrl.searchParams.get("type"); // "real" | "ai" | "all"

    let aiCounsellors: any[] = [];
    const realMap = new Map<string, any>();

    await dbConnect();
    const isConn = isDbConnected();

    // 1. Fetch counsellors from DB or Seed
    if (isConn) {
      await seedIfEmpty();
      
      // Clean up any old obsolete fake AI documents from DB
      const validSlugs = SEED_COUNSELLORS.map((s) => s.slug);
      await CounsellorModel.deleteMany({ slug: { $nin: validSlugs } }).catch(() => {});

      // Keep the sole AI counsellor synchronized
      for (const sc of SEED_COUNSELLORS) {
        await CounsellorModel.updateOne(
          { slug: sc.slug },
          {
            $set: {
              "doc.isAI": sc.isAI,
              "doc.tagline": sc.tagline,
              "doc.name": sc.name,
              "doc.experienceYears": sc.experienceYears,
              "doc.rating": sc.rating,
              "doc.ordersCount": sc.ordersCount,
              "doc.hometown": sc.hometown,
              "doc.personaPrompt": sc.personaPrompt,
            },
          },
          { upsert: true }
        ).catch(() => {});
      }

      const docs = await CounsellorModel.find({ slug: { $in: validSlugs } }).lean();
      aiCounsellors = docs
        .map((d: any) => ({
          ...d.doc,
          slug: d.slug,
          isAI: true,
        }))
        .filter(Boolean);

      if (aiCounsellors.length === 0) {
        aiCounsellors = [...SEED_COUNSELLORS];
      }

      // 2. Fetch Real Certified Human Astrologers onboarded via AstrologerModel
      const dbRealAstros = await AstrologerModel.find({ isAI: false, isActive: true })
        .select("-passwordHash")
        .sort({ isOnline: -1, ordersCount: -1 })
        .lean();

      dbRealAstros.forEach((a: any) => {
        const heartbeatTime = new Date(a.lastHeartbeat || a.updatedAt || 0).getTime();
        const isRecent = Date.now() - heartbeatTime < 120000;
        const isLive = Boolean(a.isOnline && isRecent);
        const price =
          typeof a.pricePerMin === "number" && !Number.isNaN(a.pricePerMin)
            ? Math.max(0, a.pricePerMin)
            : 25;

        realMap.set(a.slug, {
          id: a.slug,
          slug: a.slug,
          name: a.name,
          portrait: a.portrait || "/portraits/rohan.png",
          bio: a.bio || "",
          specialties: Array.isArray(a.specialties) && a.specialties.length > 0
            ? a.specialties
            : ["Vedic Astrology", "Kundli Reading"],
          categories: ["love", "career", "kundli", "marriage", "wealth"],
          languages: Array.isArray(a.languages) && a.languages.length > 0
            ? a.languages
            : ["Hindi", "English"],
          experienceYears: Number(a.experienceYears) || 0,
          rating: Number(a.rating) || 0,
          ordersCount: Number(a.ordersCount) || 0,
          pricePerMin: price,
          originalPricePerMin: price > 0 ? Math.round(price * 1.4) : 0,
          waitMinutes: 0,
          isCelebrity: false,
          isNew: true,
          isAI: false, // Verified Real Human Astrologer
          isOnline: isLive,
          hometown: a.hometown || "",
          phone: a.phone || "",
          signature: "Pranam. Graha aur dasha aapke paksh mein aayenge.",
          personaPrompt: a.bio || "",
        });
      });
    } else {
      aiCounsellors = SEED_COUNSELLORS.map((sc) => {
        const memAi = memoryFallbackStore.astrologers.get(sc.slug);
        if (memAi) {
          return {
            ...sc,
            ...memAi,
            isAI: true,
          };
        }
        return { ...sc };
      });
    }

    // Apply Admin Feature Pricing override for AI Chat ("ai_chat") if configured
    let featureConfig: any = null;
    if (isConn) {
      const setting = await SystemSettingModel.findOne({ key: "feature_pricing_config" }).lean();
      featureConfig = setting?.value || null;
    } else {
      featureConfig = memoryFallbackStore.settings.get("feature_pricing_config") || null;
    }

    const aiChatRule = featureConfig?.features?.ai_chat;
    if (aiChatRule) {
      const resolvedAiPrice =
        aiChatRule.accessMode === "free"
          ? 0
          : typeof aiChatRule.inrPrice === "number" && !Number.isNaN(aiChatRule.inrPrice)
          ? Math.max(0, aiChatRule.inrPrice)
          : null;

      if (resolvedAiPrice !== null) {
        aiCounsellors = aiCounsellors.map((c) => ({
          ...c,
          pricePerMin: resolvedAiPrice,
          originalPricePerMin: resolvedAiPrice > 0 ? Math.round(resolvedAiPrice * 1.4) : 0,
        }));
      }
    }

    // In-memory fallback for real astrologers onboarded in memory
    const memReal = Array.from(memoryFallbackStore.astrologers.values())
      .filter((a: any) => !a.isAI && a.isActive)
      .map((a: any) => {
        const heartbeatTime = new Date(a.lastHeartbeat || a.updatedAt || 0).getTime();
        const isRecent = Date.now() - heartbeatTime < 120000;
        const isLive = Boolean(a.isOnline && isRecent);
        const price =
          typeof a.pricePerMin === "number" && !Number.isNaN(a.pricePerMin)
            ? Math.max(0, a.pricePerMin)
            : 25;

        return {
          id: a.slug,
          slug: a.slug,
          name: a.name,
          portrait: a.portrait || "/portraits/rohan.png",
          bio: a.bio || "",
          specialties: Array.isArray(a.specialties) && a.specialties.length > 0
            ? a.specialties
            : ["Vedic Astrology", "Kundli Reading"],
          categories: ["love", "career", "kundli", "marriage", "wealth"],
          languages: Array.isArray(a.languages) && a.languages.length > 0
            ? a.languages
            : ["Hindi", "English"],
          experienceYears: Number(a.experienceYears) || 0,
          rating: Number(a.rating) || 0,
          ordersCount: Number(a.ordersCount) || 0,
          pricePerMin: price,
          originalPricePerMin: price > 0 ? Math.round(price * 1.4) : 0,
          waitMinutes: 0,
          isCelebrity: false,
          isNew: true,
          isAI: false,
          isOnline: isLive,
          hometown: a.hometown || "",
          phone: a.phone || "",
          signature: "Pranam. Graha aur dasha aapke paksh mein aayenge.",
          personaPrompt: a.bio || "",
        };
      });

    memReal.forEach((r) => realMap.set(r.slug, r));
    const combinedReal = Array.from(realMap.values());

    let allCounsellors = [...combinedReal, ...aiCounsellors];

    if (typeFilter === "real") {
      allCounsellors = combinedReal;
    } else if (typeFilter === "ai") {
      allCounsellors = aiCounsellors;
    }

    if (category && category !== "all") {
      allCounsellors = allCounsellors.filter(
        (c: any) => Array.isArray(c.categories) && c.categories.includes(category)
      );
    }

    return NextResponse.json({
      counsellors: allCounsellors,
      realCount: combinedReal.length,
      aiCount: aiCounsellors.length,
      isDatabaseConnected: isConn,
      count: allCounsellors.length,
    });
  } catch (err: any) {
    console.warn("[counsellors GET] error:", err.message);
    const aiList = SEED_COUNSELLORS.filter((c) => c.isAI);
    const realList = SEED_COUNSELLORS.filter((c) => !c.isAI);
    return NextResponse.json({
      counsellors: SEED_COUNSELLORS,
      realCount: realList.length,
      aiCount: aiList.length,
      isDatabaseConnected: false,
      count: SEED_COUNSELLORS.length,
    });
  }
}
