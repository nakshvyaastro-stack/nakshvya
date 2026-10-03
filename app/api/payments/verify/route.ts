import { NextRequest, NextResponse } from "next/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { TransactionModel, UserModel, memoryFallbackStore } from "@/src/lib/db/models";
import { verifyRazorpaySignature } from "@/src/lib/razorpay";
import { notifyPaymentReceived, notifyCriticalSystemIssue } from "@/src/lib/telegram";
import { auth } from "@clerk/nextjs/server";

export async function POST(req: NextRequest) {
  try {
    let authUserId: string | null = null;
    try {
      const authRes = await auth();
      authUserId = authRes.userId;
    } catch {
      authUserId = null;
    }
    if (!authUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      amount,
      bonus = 0,
      isTrial = false,
    } = await req.json();
    const userId = authUserId;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json({ error: "Missing verification parameters" }, { status: 400 });
    }

    const verification = verifyRazorpaySignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    });

    if (!verification.isValid) {
      return NextResponse.json(
        {
          success: false,
          error: "Signature verification failed",
          reason: verification.reason,
        },
        { status: 400 }
      );
    }

    const totalCredit = (Number(amount) || 0) + (Number(bonus) || 0);

    let updatedBalance = 0;
    await dbConnect();
    if (isDbConnected()) {
      const existingTx = await TransactionModel.findOne({ razorpayOrderId });
      if (existingTx && existingTx.status === "paid") {
        return NextResponse.json({ error: "Order already paid" }, { status: 400 });
      }

      await TransactionModel.findOneAndUpdate(
        { razorpayOrderId },
        {
          $set: {
            razorpayPaymentId,
            razorpaySignature,
            status: "paid",
          },
        },
        { upsert: true }
      );

      if (isTrial) {
        const expiresAt = new Date(Date.now() + 5 * 60 * 60 * 1000);
        const user = await UserModel.findByIdAndUpdate(
          userId,
          { $set: { "activeTrial.isActive": true, "activeTrial.expiresAt": expiresAt } },
          { returnDocument: "after", upsert: true }
        );
        updatedBalance = user.paidCredits;
      } else {
        const user = await UserModel.findByIdAndUpdate(
          userId,
          { $inc: { paidCredits: totalCredit } },
          { returnDocument: "after", upsert: true }
        );
        updatedBalance = user.paidCredits;
      }
    } else {
      if (!isTrial) {
        updatedBalance = memoryFallbackStore.updateWallet(userId, totalCredit);
      }
    }

    // Dispatch Telegram Payment Alert
    notifyPaymentReceived({
      orderId: razorpayOrderId,
      amount: Number(amount) || 0,
      packName: isTrial ? "5-Hour Free Chat Pass" : `₹${amount} Recharge (+₹${bonus} Bonus)`,
      userId,
      creditsAdded: totalCredit,
    });

    if (isTrial) {
      return NextResponse.json({
        success: true,
        message: "5-Hour Free Chat Pass activated successfully!",
        isTrialActivated: true,
        newPaidCredits: updatedBalance,
      });
    }

    return NextResponse.json({
      success: true,
      message: `₹${totalCredit} worth of Paid Credits added to your wallet!`,
      creditedAmount: totalCredit,
      newPaidCredits: updatedBalance,
    });
  } catch (err: any) {
    console.error("Verify payment error:", err);
    notifyCriticalSystemIssue({
      module: "Payment Verification",
      error: err.message || String(err),
    });
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
