import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { PayoutRequestModel, AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { requireAdmin } from "@/src/lib/auth/adminAuth";
import { sendPushToAstrologer } from "@/src/lib/notifications/webPush";

export async function GET(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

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
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const { payoutId, action, utrNumber, adminNotes } = body;

    if (!payoutId) {
      return NextResponse.json({ error: "payoutId is required" }, { status: 400 });
    }

    const { isConnected } = await connectToDatabase();

    if (action === "mark_paid") {
      if (!utrNumber) {
        return NextResponse.json(
          { error: "UTR / Transaction Reference number is required" },
          { status: 400 }
        );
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

        // Increment astrologer totalPaidOut
        await AstrologerModel.updateOne(
          { _id: payout.astrologerId },
          { $inc: { totalPaidOut: payout.amount } }
        );

        sendPushToAstrologer(
          { slug: payout.astrologerSlug, id: payout.astrologerId },
          {
            title: `Payout Processed: ₹${payout.amount}`,
            body: `UTR ${utrNumber} has been credited to your account.`,
            url: "/astrologer",
            tag: `payout-${payout._id}`,
          }
        ).catch(() => {});

        return NextResponse.json({ status: "ok", payout });
      }

      // Memory fallback
      const list = memoryFallbackStore.payouts || [];
      const item = list.find((p: any) => p.id === payoutId || p._id === payoutId);
      if (item) {
        item.status = "paid";
        item.utrNumber = utrNumber;
        item.adminNotes = adminNotes || "";
        item.paidAt = new Date().toISOString();
      }
      return NextResponse.json({ status: "ok", payout: item });
    }

    if (action === "reject") {
      if (isConnected) {
        const payout = await PayoutRequestModel.findById(payoutId);
        if (!payout) {
          return NextResponse.json({ error: "Payout request not found" }, { status: 404 });
        }

        // Refund withdrawable balance back to astrologer
        await AstrologerModel.updateOne(
          { _id: payout.astrologerId },
          { $inc: { withdrawableBalance: payout.amount } }
        );

        payout.status = "rejected";
        payout.adminNotes = adminNotes || "Rejected by administrator";
        await payout.save();

        return NextResponse.json({ status: "ok", payout });
      }

      // Memory fallback
      const list = memoryFallbackStore.payouts || [];
      const item = list.find((p: any) => p.id === payoutId || p._id === payoutId);
      if (item) {
        item.status = "rejected";
        item.adminNotes = adminNotes || "Rejected by administrator";
      }
      return NextResponse.json({ status: "ok", payout: item });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to process payout" },
      { status: 500 }
    );
  }
}
