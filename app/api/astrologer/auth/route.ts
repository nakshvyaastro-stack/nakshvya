import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const { isConnected } = await connectToDatabase();

    let astro: any = null;

    if (isConnected) {
      astro = await AstrologerModel.findOne({ email: cleanEmail });
    }

    if (!astro) {
      // Check memory fallback
      astro = Array.from(memoryFallbackStore.astrologers.values()).find(
        (a: any) => a.email && a.email.toLowerCase() === cleanEmail
      );
    }

    // Also support default demo credentials for easy onboarding/testing
    if (!astro && (cleanEmail === "demo@astroguru.com" || cleanEmail === "astrologer@astroguru.com")) {
      astro = {
        _id: "astro_demo_1",
        slug: "acharya-vikramaditya",
        name: "Acharya Vikramaditya",
        email: cleanEmail,
        passwordHash: "astro123",
        phone: "+91 98765 43210",
        portrait: "/portraits/rohan.png",
        bio: "Specialist in Career & Relationship Jyotish",
        specialties: ["Career", "Love & Marriage", "Kundli Reading"],
        languages: ["Hindi", "English"],
        experienceYears: 15,
        rating: 4.95,
        ordersCount: 1420,
        pricePerMin: 25,
        minPriceAllowed: 10,
        maxPriceAllowed: 150,
        commissionRate: 0.70,
        isOnline: true,
        isBusy: false,
        isActive: true,
        isAI: false,
        lifetimeGrossEarnings: 45000,
        withdrawableBalance: 12500,
        totalPaidOut: 19000,
        bankDetails: {
          accountHolderName: "Vikramaditya Sharma",
          accountNumber: "50100492817291",
          ifscCode: "HDFC0000128",
          bankName: "HDFC Bank",
          upiId: "vikram@okhdfcbank",
        },
      };
      memoryFallbackStore.astrologers.set(astro.slug, astro);
    }

    if (!astro) {
      return NextResponse.json({ error: "Astrologer not found with this email" }, { status: 404 });
    }

    // Verify password (plain check or hash check)
    if (astro.passwordHash && astro.passwordHash !== password) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    // Sanitize output (don't return password)
    const sanitized = { ...astro };
    delete sanitized.passwordHash;

    return NextResponse.json({
      status: "ok",
      message: "Login successful",
      astrologer: sanitized,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Login failed" }, { status: 500 });
  }
}
