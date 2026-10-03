import { NextRequest, NextResponse } from "next/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { TransactionModel, UserModel } from "@/src/lib/db/models";
import { verifyWebhookSignature } from "@/src/lib/razorpay";

export async function POST(req: NextRequest) {
  const signature = req.headers.get("x-razorpay-signature") || "";
  const rawBody = await req.text();
  const isValid = verifyWebhookSignature(rawBody, signature);
  if (!isValid) return new NextResponse("Invalid Webhook Signature", { status: 400 });

  const body = JSON.parse(rawBody);
  if (body.event === "payment.captured") {
    const payment = body.payload?.payment?.entity;
    if (!payment?.order_id) return NextResponse.json({ status: "ignored" });

    await dbConnect();
    if (!isDbConnected()) return NextResponse.json({ status: "db_unavailable" });

    // Idempotency: only process once
    const tx = await TransactionModel.findOneAndUpdate(
      { razorpayOrderId: payment.order_id, status: { $ne: "paid" } },
      { $set: { status: "paid", razorpayPaymentId: payment.id } },
      { returnDocument: "after" }
    );

    if (!tx) {
      // Already processed by /verify — skip
      return NextResponse.json({ status: "already_processed" });
    }

    // Grant credits only if /verify hasn't already done it
    if (tx.userId && tx.amount) {
      const totalCredit = (tx.amount || 0) + (tx.bonusAmount || 0);
      await UserModel.findByIdAndUpdate(tx.userId, {
        $inc: { paidCredits: totalCredit },
      });
      console.log(`[Webhook] Credited ${totalCredit} to ${tx.userId}`);
    }
  }

  return NextResponse.json({ status: "ok" });
}
