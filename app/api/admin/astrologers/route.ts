import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, SystemSettingModel, memoryFallbackStore } from "@/src/lib/db/models";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";
import { DEFAULT_CONFIG } from "@/src/lib/featurePricingStore";
import { requireAdmin } from "@/src/lib/auth/adminAuth";
import { hashPassword } from "@/src/lib/auth/passwords";
import { getAstrologerChatStatsMap } from "@/src/lib/admin/astrologerChats";

function attachChatStats<T extends { slug: string }>(
  list: T[],
  statsMap: Map<string, { totalChats: number; totalMessages: number; lastChatAt: string | null }>
) {
  return list.map((astro) => {
    const st = statsMap.get(astro.slug);
    return {
      ...astro,
      totalChats: st?.totalChats ?? 0,
      totalMessages: st?.totalMessages ?? 0,
      lastChatAt: st?.lastChatAt ?? null,
    };
  });
}

export async function GET(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const { isConnected } = await connectToDatabase();
    const chatStatsMap = await getAstrologerChatStatsMap(isConnected);

    if (isConnected) {
      // Exclude passwordHash from returned records
      const dbAstros = await AstrologerModel.find()
        .select("-passwordHash")
        .sort({ createdAt: -1 })
        .lean();
      if (dbAstros && dbAstros.length > 0) {
        return NextResponse.json({
          status: "ok",
          astrologers: attachChatStats(dbAstros, chatStatsMap),
        });
      }
    }

    // Return in-memory or seed astrologers if DB is empty
    const inMemList = Array.from(memoryFallbackStore.astrologers.values()).map((a: any) => {
      const sanitized = { ...a };
      delete sanitized.passwordHash;
      return sanitized;
    });

    if (inMemList.length > 0) {
      return NextResponse.json({
        status: "ok",
        astrologers: attachChatStats(inMemList, chatStatsMap),
      });
    }

    // Transform seed counsellors as initial astrologers
    const initialAstros = SEED_COUNSELLORS.map((c) => ({
      _id: c.slug,
      slug: c.slug,
      name: c.name,
      email: `${c.slug}@nakshvya.com`,
      phone: "+91 98765 43210",
      portrait: c.portrait,
      bio: c.bio,
      specialties: c.specialties,
      languages: c.languages,
      experienceYears: c.experienceYears,
      rating: c.rating,
      ordersCount: c.ordersCount,
      pricePerMin: c.pricePerMin,
      minPriceAllowed: 10,
      maxPriceAllowed: 150,
      commissionRate: 0.7,
      isOnline: false,
      isBusy: false,
      isActive: true,
      isAI: c.isAI ?? true,
      lifetimeGrossEarnings: Math.floor(c.ordersCount * c.pricePerMin * 8),
      withdrawableBalance: Math.floor(c.ordersCount * c.pricePerMin * 8 * 0.7),
      totalPaidOut: 0,
      bankDetails: {
        accountHolderName: c.name,
        accountNumber: "50100492817291",
        ifscCode: "HDFC0000128",
        bankName: "HDFC Bank",
        upiId: `${c.slug}@okhdfcbank`,
      },
      createdAt: new Date(),
    }));

    initialAstros.forEach((a) => {
      memoryFallbackStore.astrologers.set(a.slug, a);
    });

    return NextResponse.json({
      status: "ok",
      astrologers: attachChatStats(initialAstros, chatStatsMap),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch astrologers" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const {
      name,
      email,
      password,
      phone,
      portrait,
      hometown,
      bio,
      specialties,
      languages,
      experienceYears,
      pricePerMin,
      commissionRate,
      bankDetails,
    } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    // Generate unique slug from name
    const baseSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAstro = {
      slug,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password), // Enterprise PBKDF2 hashed credentials
      phone: phone || "",
      portrait: portrait || "/portraits/rohan.png",
      hometown: typeof hometown === "string" ? hometown.trim() : "",
      bio: bio || "",
      specialties: specialties || ["Vedic Astrology", "Kundli Reading"],
      languages: languages || ["Hindi", "English"],
      experienceYears: Number(experienceYears) || 0,
      rating: 0,
      ordersCount: 0,
      pricePerMin:
        pricePerMin !== undefined &&
        pricePerMin !== "" &&
        !Number.isNaN(Number(pricePerMin))
          ? Math.max(0, Number(pricePerMin))
          : 25,
      minPriceAllowed: 0,
      maxPriceAllowed: 150,
      commissionRate: commissionRate !== undefined ? Number(commissionRate) : 0.7,
      isOnline: false,
      isBusy: false,
      isActive: true,
      isAI: false, // Explicitly false for REAL astrologers
      lifetimeGrossEarnings: 0,
      withdrawableBalance: 0,
      totalPaidOut: 0,
      bankDetails: bankDetails || {
        accountHolderName: name,
        accountNumber: "",
        ifscCode: "",
        bankName: "",
        upiId: "",
      },
      createdAt: new Date(),
    };

    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const created = await AstrologerModel.create(newAstro);
      const sanitized: any = created.toObject();
      delete sanitized.passwordHash;
      return NextResponse.json({ status: "ok", astrologer: sanitized });
    }

    // In-memory fallback
    memoryFallbackStore.astrologers.set(newAstro.slug, newAstro);
    const sanitized = { ...newAstro };
    delete (sanitized as any).passwordHash;
    return NextResponse.json({ status: "ok", astrologer: sanitized });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to create astrologer" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const {
      slug,
      newPassword,
      name,
      email,
      phone,
      portrait,
      hometown,
      bio,
      specialties,
      languages,
      experienceYears,
      pricePerMin,
      commissionRate,
      isActive,
    } = body;

    if (!slug) {
      return NextResponse.json({ error: "Astrologer slug is required" }, { status: 400 });
    }

    const { isConnected } = await connectToDatabase();
    const updateFields: any = {};

    if (newPassword && newPassword.trim()) {
      updateFields.passwordHash = hashPassword(newPassword.trim());
    }
    if (typeof name === "string" && name.trim()) {
      updateFields.name = name.trim();
    }
    if (typeof email === "string" && email.trim()) {
      updateFields.email = email.trim().toLowerCase();
    }
    if (typeof phone === "string") {
      updateFields.phone = phone.trim();
    }
    if (typeof portrait === "string" && portrait.trim()) {
      updateFields.portrait = portrait.trim();
    }
    if (typeof hometown === "string") {
      updateFields.hometown = hometown.trim();
    }
    if (typeof bio === "string") {
      updateFields.bio = bio.trim();
    }
    if (Array.isArray(specialties)) {
      updateFields.specialties = specialties.map((s: any) => String(s).trim()).filter(Boolean);
    }
    if (Array.isArray(languages)) {
      updateFields.languages = languages.map((l: any) => String(l).trim()).filter(Boolean);
    }
    if (experienceYears !== undefined && !Number.isNaN(Number(experienceYears))) {
      updateFields.experienceYears = Math.max(0, Number(experienceYears));
    }
    if (pricePerMin !== undefined && !Number.isNaN(Number(pricePerMin))) {
      updateFields.pricePerMin = Math.max(0, Number(pricePerMin));
    }
    if (commissionRate !== undefined && !Number.isNaN(Number(commissionRate))) {
      updateFields.commissionRate = Number(commissionRate);
    }
    if (isActive !== undefined) {
      updateFields.isActive = Boolean(isActive);
    }

    if (isConnected) {
      const updated = await AstrologerModel.findOneAndUpdate(
        { slug },
        { $set: updateFields },
        { new: true }
      ).select("-passwordHash");

      if (updated) {
        return NextResponse.json({ status: "ok", astrologer: updated });
      }

      // Check if it's an AI counsellor stored in CounsellorDoc
      const seedMatch = SEED_COUNSELLORS.find((c) => c.slug === slug);
      if (seedMatch) {
        const docSet: Record<string, any> = {};
        for (const [k, v] of Object.entries(updateFields)) {
          docSet[`doc.${k}`] = v;
        }
        if (typeof updateFields.pricePerMin === "number") {
          docSet["doc.originalPricePerMin"] =
            updateFields.pricePerMin > 0 ? Math.round(updateFields.pricePerMin * 1.4) : 0;

          // Sync feature_pricing_config.features.ai_chat so both Admin panels stay aligned
          const existingSetting = await SystemSettingModel.findOne({ key: "feature_pricing_config" }).lean();
          const currentConfig = existingSetting?.value || JSON.parse(JSON.stringify(DEFAULT_CONFIG));
          const aiRule = currentConfig.features?.ai_chat || { ...DEFAULT_CONFIG.features.ai_chat };
          aiRule.inrPrice = updateFields.pricePerMin;
          aiRule.creditCost = updateFields.pricePerMin;
          aiRule.accessMode = updateFields.pricePerMin === 0 ? "free" : (aiRule.accessMode === "free" ? "freemium" : aiRule.accessMode);
          currentConfig.features = { ...currentConfig.features, ai_chat: aiRule };
          currentConfig.updatedAt = new Date().toISOString();
          await SystemSettingModel.findOneAndUpdate(
            { key: "feature_pricing_config" },
            { key: "feature_pricing_config", value: currentConfig },
            { upsert: true }
          );
          memoryFallbackStore.settings.set("feature_pricing_config", currentConfig);
        }

        const CounsellorDocModel = mongoose.models.CounsellorDoc;
        if (CounsellorDocModel) {
          await CounsellorDocModel.updateOne(
            { slug },
            { $set: docSet },
            { upsert: true }
          );
        }
        return NextResponse.json({
          status: "ok",
          astrologer: { ...seedMatch, ...updateFields, slug },
        });
      }

      return NextResponse.json({ error: "Astrologer not found" }, { status: 404 });
    }

    // In-memory fallback
    let astro = memoryFallbackStore.astrologers.get(slug);
    if (!astro) {
      const seedMatch = SEED_COUNSELLORS.find((c) => c.slug === slug);
      if (!seedMatch) {
        return NextResponse.json({ error: "Astrologer not found" }, { status: 404 });
      }
      astro = { ...seedMatch } as any;
    }
    Object.assign(astro!, updateFields);
    memoryFallbackStore.astrologers.set(slug, astro);

    if (astro!.isAI && typeof updateFields.pricePerMin === "number") {
      const currentConfig =
        memoryFallbackStore.settings.get("feature_pricing_config") ||
        JSON.parse(JSON.stringify(DEFAULT_CONFIG));
      const aiRule = currentConfig.features?.ai_chat || { ...DEFAULT_CONFIG.features.ai_chat };
      aiRule.inrPrice = updateFields.pricePerMin;
      aiRule.creditCost = updateFields.pricePerMin;
      aiRule.accessMode = updateFields.pricePerMin === 0 ? "free" : (aiRule.accessMode === "free" ? "freemium" : aiRule.accessMode);
      currentConfig.features = { ...currentConfig.features, ai_chat: aiRule };
      currentConfig.updatedAt = new Date().toISOString();
      memoryFallbackStore.settings.set("feature_pricing_config", currentConfig);
    }

    const sanitized = { ...astro };
    delete (sanitized as any).passwordHash;
    return NextResponse.json({ status: "ok", astrologer: sanitized });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update astrologer" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "Astrologer slug is required" }, { status: 400 });
    }

    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const deleted = await AstrologerModel.findOneAndDelete({ slug });
      if (!deleted) {
        return NextResponse.json({ error: "Astrologer not found" }, { status: 404 });
      }
    }

    memoryFallbackStore.astrologers.delete(slug);
    return NextResponse.json({ status: "ok", message: `Astrologer ${slug} deleted successfully` });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to delete astrologer" },
      { status: 500 }
    );
  }
}
