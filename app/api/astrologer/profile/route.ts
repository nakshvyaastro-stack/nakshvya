import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { requireAstrologer } from "@/src/lib/auth/astrologerAuth";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (!slug) return NextResponse.json({ error: "slug is required" }, { status: 400 });

    const { isConnected } = await connectToDatabase();
    let astro: any = null;

    if (isConnected) {
      astro = await AstrologerModel.findOne({ slug }).lean();
    }
    if (!astro) {
      astro = memoryFallbackStore.astrologers.get(slug);
    }

    if (!astro) {
      return NextResponse.json({ error: "Astrologer not found" }, { status: 404 });
    }

    const sanitized = { ...astro };
    delete sanitized.passwordHash;
    return NextResponse.json({ status: "ok", astrologer: sanitized });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, isOnline, pricePerMin, bankDetails } = body;

    if (!slug) {
      return NextResponse.json({ error: "slug is required" }, { status: 400 });
    }

    // Cryptographic Session Verification (Ensures astrologer can only modify their own profile)
    const authErr = await requireAstrologer(req, slug);
    if (authErr) return authErr;

    const { isConnected } = await connectToDatabase();
    const updateData: any = {};

    if (typeof isOnline === "boolean") updateData.isOnline = isOnline;
    if (typeof pricePerMin === "number") {
      // Enforce reasonable bounds: 10 to 200
      updateData.pricePerMin = Math.max(10, Math.min(200, pricePerMin));
    }
    if (bankDetails) updateData.bankDetails = bankDetails;

    if (isConnected) {
      const updated = await AstrologerModel.findOneAndUpdate(
        { slug },
        { $set: updateData },
        { new: true }
      ).lean();
      return NextResponse.json({ status: "ok", astrologer: updated });
    } else {
      const existing = memoryFallbackStore.astrologers.get(slug);
      if (existing) {
        Object.assign(existing, updateData);
        return NextResponse.json({ status: "ok", astrologer: existing });
      }
      return NextResponse.json({ error: "Astrologer not found" }, { status: 404 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update profile" }, { status: 500 });
  }
}
