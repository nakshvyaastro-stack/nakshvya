import { NextRequest, NextResponse } from "next/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { TransactionModel, UserModel } from "@/src/lib/db/models";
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

    const body = await req.json();
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json({ error: "Missing verification parameters" }, { status: 400 });
    }

    // 1. Cryptographically verify signature from Razorpay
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

    // 2. Connect to DB and fetch source-of-truth transaction
    await dbConnect();
    if (!isDbConnected()) {
      return NextResponse.json(
        { error: "Database unavailable. Payment will be verified and credited via background webhook." },
        { status: 503 }
      );
    }

    const existingTx = await TransactionModel.findOne({ razorpayOrderId });
    if (!existingTx) {
      return NextResponse.json({ error: "Order not found in records" }, { status: 404 });
    }

    // 3. Prevent IDOR: Enforce order belongs to authenticated user
    if (existingTx.userId !== authUserId) {
      return NextResponse.json(
        { error: "Forbidden: Order does not belong to authenticated user" },
        { status: 403 }
      );
    }

    // 4. Idempotency: Prevent replay attacks
    if (existingTx.status === "paid") {
      return NextResponse.json({ error: "Order has already been processed and paid" }, { status: 400 });
    }

    // 5. Read amount, bonus, and trial status strictly from verified DB transaction (NOT untrusted client body)
    const verifiedAmount = Number(existingTx.amount) || 0;
    const verifiedBonus = Number(existingTx.bonusAmount) || 0;
    const isTrial = Boolean(existingTx.isTrial);
    const totalCredit = verifiedAmount + verifiedBonus;

    // 6. Mark transaction as paid
    existingTx.razorpayPaymentId = razorpayPaymentId;
    existingTx.razorpaySignature = razorpaySignature;
    existingTx.status = "paid";
    await existingTx.save();

    let updatedBalance = 0;
    if (isTrial) {
      const expiresAt = new Date(Date.now() + 5 * 60 * 60 * 1000);
      const user = await UserModel.findByIdAndUpdate(
        authUserId,
        { $set: { "activeTrial.isActive": true, "activeTrial.expiresAt": expiresAt } },
        { returnDocument: "after", upsert: true }
      );
      updatedBalance = user?.paidCredits || 0;
    } else {
      const user = await UserModel.findByIdAndUpdate(
        authUserId,
        { $inc: { paidCredits: totalCredit } },
        { returnDocument: "after", upsert: true }
      );
      updatedBalance = user?.paidCredits || 0;
    }

    // 7. Dispatch Telegram Payment Alert with authentic DB values
    await notifyPaymentReceived({
      orderId: razorpayOrderId,
      amount: verifiedAmount,
      packName: isTrial ? "5-Hour Free Chat Pass" : `₹${verifiedAmount} Recharge (+₹${verifiedBonus} Bonus)`,
      userId: authUserId,
      creditsAdded: totalCredit,
    }).catch(() => {});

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
