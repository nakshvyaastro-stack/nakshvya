import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, Document, Model } from "mongoose";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";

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
      
      // Keep seeded counsellor records synchronized with current SEED_COUNSELLORS isAI status
      for (const sc of SEED_COUNSELLORS) {
        await CounsellorModel.updateOne(
          { slug: sc.slug },
          { $set: { "doc.isAI": sc.isAI, "doc.tagline": sc.tagline } }
        ).catch(() => {});
      }

      const docs = await CounsellorModel.find({}).limit(100).lean();
      const mappedDocs = docs
        .map((d: any) => ({
          ...d.doc,
          slug: d.slug,
          isAI: Boolean(d.doc?.isAI),
        }))
        .filter(Boolean);

      aiCounsellors = mappedDocs.filter((c: any) => c.isAI === true);
      const seededReal = mappedDocs.filter((c: any) => !c.isAI);
      seededReal.forEach((r: any) => realMap.set(r.slug, r));

      // 2. Fetch Real Certified Human Astrologers onboarded via AstrologerModel
      const dbRealAstros = await AstrologerModel.find({ isAI: false, isActive: true })
        .select("-passwordHash")
        .sort({ isOnline: -1, ordersCount: -1 })
        .lean();

      dbRealAstros.forEach((a: any) => {
        const heartbeatTime = new Date(a.lastHeartbeat || a.updatedAt || 0).getTime();
        const isRecent = Date.now() - heartbeatTime < 120000;
        const isLive = Boolean(a.isOnline && isRecent);

        realMap.set(a.slug, {
          id: a.slug,
          slug: a.slug,
          name: a.name,
          portrait: a.portrait || "/portraits/rohan.png",
          bio: a.bio,
          specialties: a.specialties || ["Vedic Astrology", "Kundli Reading"],
          categories: ["love", "career", "kundli", "marriage", "wealth"],
          languages: a.languages || ["Hindi", "English"],
          experienceYears: a.experienceYears || 7,
          rating: a.rating || 4.95,
          ordersCount: a.ordersCount || 0,
          pricePerMin: a.pricePerMin || 25,
          originalPricePerMin: Math.round((a.pricePerMin || 25) * 1.4),
          waitMinutes: isLive ? 0 : 999,
          isCelebrity: false,
          isNew: true,
          isAI: false, // Verified Real Human Astrologer
          isOnline: isLive,
          hometown: a.hometown || "Varanasi, India",
          signature: "Pranam. Graha aur dasha aapke paksh mein aayenge.",
          personaPrompt: a.bio,
        });
      });
    } else {
      aiCounsellors = SEED_COUNSELLORS.filter((c) => Boolean(c.isAI));
      const seededReal = SEED_COUNSELLORS.filter((c) => !c.isAI);
      seededReal.forEach((r) => realMap.set(r.slug, r));
    }

    // In-memory fallback for real astrologers onboarded in memory
    const memReal = Array.from(memoryFallbackStore.astrologers.values())
      .filter((a: any) => !a.isAI && a.isActive)
      .map((a: any) => {
        const heartbeatTime = new Date(a.lastHeartbeat || a.updatedAt || 0).getTime();
        const isRecent = Date.now() - heartbeatTime < 120000;
        const isLive = Boolean(a.isOnline && isRecent);

        return {
          id: a.slug,
          slug: a.slug,
          name: a.name,
          portrait: a.portrait || "/portraits/rohan.png",
          bio: a.bio,
          specialties: a.specialties || ["Vedic Astrology", "Kundli Reading"],
          categories: ["love", "career", "kundli", "marriage", "wealth"],
          languages: a.languages || ["Hindi", "English"],
          experienceYears: a.experienceYears || 7,
          rating: a.rating || 4.95,
          ordersCount: a.ordersCount || 0,
          pricePerMin: a.pricePerMin || 25,
          originalPricePerMin: Math.round((a.pricePerMin || 25) * 1.4),
          waitMinutes: isLive ? 0 : 999,
          isCelebrity: false,
          isNew: true,
          isAI: false,
          isOnline: isLive,
          hometown: a.hometown || "Varanasi, India",
          signature: "Pranam. Graha aur dasha aapke paksh mein aayenge.",
          personaPrompt: a.bio,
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
