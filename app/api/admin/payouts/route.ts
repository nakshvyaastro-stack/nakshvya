import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { PayoutRequestModel, AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";

export async function GET() {
  try {
    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const dbPayouts = await PayoutRequestModel.find().sort({ createdAt: -1 }).lean();
      if (dbPayouts && dbPayouts.length > 0) {
        return NextResponse.json({ status: "ok", payouts: dbPayouts });
      }
    }

    // In-memory fallback
    const list = memoryFallbackStore.payouts || [];
    return NextResponse.json({ status: "ok", payouts: list });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch payouts" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { payoutId, action, utrNumber, adminNotes } = body;

    if (!payoutId) {
      return NextResponse.json({ error: "payoutId is required" }, { status: 400 });
    }

    const { isConnected } = await connectToDatabase();

    if (action === "mark_paid") {
      if (!utrNumber) {
        return NextResponse.json({ error: "UTR / Transaction Reference number is required" }, { status: 400 });
      }

      if (isConnected) {
        const payout = await PayoutRequestModel.findById(payoutId);
        if (!payout) {
          return NextResponse.json({ error: "Payout request not found" }, { status: 404 });
        }

        payout.status = "paid";
        payout.utrNumber = utrNumber;
        payout.adminNotes = adminNotes || "";
        payout.paidAt = new Date();
        await payout.save();

        // Deduct from astrologer withdrawable balance and add to totalPaidOut
        await AstrologerModel.findOneAndUpdate(
          { $or: [{ _id: payout.astrologerId }, { slug: payout.astrologerSlug }] },
          {
            $inc: {
              withdrawableBalance: -payout.amount,
              totalPaidOut: payout.amount,
            },
          }
        );

        return NextResponse.json({ status: "ok", message: "Payout marked as paid successfully", payout });
      } else {
        // Fallback store
        const p = memoryFallbackStore.payouts.find((item: any) => item._id === payoutId || item.id === payoutId);
        if (p) {
          p.status = "paid";
          p.utrNumber = utrNumber;
          p.adminNotes = adminNotes || "";
          p.paidAt = new Date().toISOString();

          // Deduct from memory astro
          const astro = memoryFallbackStore.astrologers.get(p.astrologerSlug);
          if (astro) {
            astro.withdrawableBalance = Math.max(0, (astro.withdrawableBalance || 0) - p.amount);
            astro.totalPaidOut = (astro.totalPaidOut || 0) + p.amount;
          }
          return NextResponse.json({ status: "ok", message: "Payout marked as paid successfully", payout: p });
        }
      }
    } else if (action === "reject") {
      if (isConnected) {
        const payout = await PayoutRequestModel.findById(payoutId);
        if (!payout) return NextResponse.json({ error: "Payout request not found" }, { status: 404 });
        payout.status = "rejected";
        payout.adminNotes = adminNotes || "Rejected by admin";
        await payout.save();
        return NextResponse.json({ status: "ok", message: "Payout rejected", payout });
      } else {
        const p = memoryFallbackStore.payouts.find((item: any) => item._id === payoutId || item.id === payoutId);
        if (p) {
          p.status = "rejected";
          p.adminNotes = adminNotes || "Rejected by admin";
          return NextResponse.json({ status: "ok", message: "Payout rejected", payout: p });
        }
      }
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update payout" }, { status: 500 });
  }
}
