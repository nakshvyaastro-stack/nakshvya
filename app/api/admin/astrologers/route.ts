import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";

export async function GET() {
  try {
    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const dbAstros = await AstrologerModel.find().sort({ createdAt: -1 }).lean();
      if (dbAstros && dbAstros.length > 0) {
        return NextResponse.json({ status: "ok", astrologers: dbAstros });
      }
    }

    // Return in-memory or seed astrologers if DB is empty
    const inMemList = Array.from(memoryFallbackStore.astrologers.values());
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
      commissionRate: 0.70,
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
        upiId: `${c.slug.replace(/-/g, "")}@okaxis`,
      },
      createdAt: new Date().toISOString(),
    }));

    initialAstros.forEach((a) => memoryFallbackStore.astrologers.set(a.slug, a));
    return NextResponse.json({ status: "ok", astrologers: initialAstros });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch astrologers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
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
      passwordHash: password, // In production can be hashed with bcrypt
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
      commissionRate: Number(commissionRate) || 0.70,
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
      return NextResponse.json({ status: "ok", astrologer: created });
    } else {
      memoryFallbackStore.astrologers.set(slug, { ...newAstro, _id: slug });
      return NextResponse.json({ status: "ok", astrologer: { ...newAstro, _id: slug } });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create astrologer" }, { status: 500 });
  }
}
