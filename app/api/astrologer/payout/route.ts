import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { PayoutRequestModel, AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { requireAstrologer } from "@/src/lib/auth/astrologerAuth";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (!slug) return NextResponse.json({ error: "slug is required" }, { status: 400 });

    const authErr = await requireAstrologer(req, slug);
    if (authErr) return authErr;

    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const list = await PayoutRequestModel.find({ astrologerSlug: slug }).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ status: "ok", payouts: list });
    }

    const list = (memoryFallbackStore.payouts || []).filter((p: any) => p.astrologerSlug === slug);
    return NextResponse.json({ status: "ok", payouts: list });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { astrologerSlug, amount, payoutMethod, payoutDetails } = body;

    if (!astrologerSlug || !amount || amount <= 0) {
      return NextResponse.json({ error: "astrologerSlug and valid amount are required" }, { status: 400 });
    }

    const authErr = await requireAstrologer(req, astrologerSlug);
    if (authErr) return authErr;

    const { isConnected } = await connectToDatabase();
    let astro: any = null;

    if (isConnected) {
      astro = await AstrologerModel.findOne({ slug: astrologerSlug });
    } else {
      astro = memoryFallbackStore.astrologers.get(astrologerSlug);
    }

    if (!astro) {
      return NextResponse.json({ error: "Astrologer not found" }, { status: 404 });
    }

    if (amount > (astro.withdrawableBalance || 0)) {
      return NextResponse.json(
        { error: `Insufficient balance. Available to withdraw: ₹${astro.withdrawableBalance || 0}` },
        { status: 400 }
      );
    }

    const newRequest = {
      astrologerId: String(astro._id || astro.slug),
      astrologerSlug: astro.slug,
      astrologerName: astro.name,
      amount: Number(amount),
      status: "pending" as const,
      payoutMethod: (payoutMethod || "upi") as "upi" | "bank_transfer",
      payoutDetails: payoutDetails || astro.bankDetails,
      requestedAt: new Date(),
    };

    if (isConnected) {
      const created = await PayoutRequestModel.create(newRequest);
      return NextResponse.json({ status: "ok", message: "Payout request submitted", payout: created });
    } else {
      const p = { ...newRequest, _id: `payout_${Date.now()}` };
      memoryFallbackStore.payouts.unshift(p);
      return NextResponse.json({ status: "ok", message: "Payout request submitted", payout: p });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create payout request" }, { status: 500 });
  }
}
