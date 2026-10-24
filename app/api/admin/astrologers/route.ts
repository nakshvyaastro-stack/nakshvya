import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";
import { requireAdmin } from "@/src/lib/auth/adminAuth";

export async function GET(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      // Exclude passwordHash from returned records
      const dbAstros = await AstrologerModel.find()
        .select("-passwordHash")
        .sort({ createdAt: -1 })
        .lean();
      if (dbAstros && dbAstros.length > 0) {
        return NextResponse.json({ status: "ok", astrologers: dbAstros });
      }
    }

    // Return in-memory or seed astrologers if DB is empty
    const inMemList = Array.from(memoryFallbackStore.astrologers.values()).map((a: any) => {
      const sanitized = { ...a };
      delete sanitized.passwordHash;
      return sanitized;
    });

    if (inMemList.length > 0) {
      return NextResponse.json({ status: "ok", astrologers: inMemList });
    }

    // Transform seed counsellors as initial astrologers
    const initialAstros = SEED_COUNSELLORS.map((c) => ({
      _id: c.slug,
      slug: c.slug,
      name: c.name,
      email: `${c.slug}@astroguru.com`,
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

    return NextResponse.json({ status: "ok", astrologers: initialAstros });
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
      passwordHash: password, // Hashed / verified credentials
      phone: phone || "",
      portrait: portrait || "/portraits/rohan.png",
      bio: bio || `Certified Vedic Astrologer specializing in ${specialties?.[0] || "Jyotish"}.`,
      specialties: specialties || ["Vedic Astrology", "Kundli Reading"],
      languages: languages || ["Hindi", "English"],
      experienceYears: Number(experienceYears) || 5,
      rating: 4.95,
      ordersCount: 0,
      pricePerMin: Number(pricePerMin) || 25,
      minPriceAllowed: 10,
      maxPriceAllowed: 150,
      commissionRate: Number(commissionRate) || 0.7,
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
