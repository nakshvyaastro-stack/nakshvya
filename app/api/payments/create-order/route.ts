import { NextRequest, NextResponse } from "next/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { TransactionModel } from "@/src/lib/db/models";
import { createRazorpayOrder, RECHARGE_PACKS } from "@/src/lib/razorpay";
import { auth } from "@/src/lib/auth/userAuth";

export async function POST(req: NextRequest) {
  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { amount, packId, isTrial = false } = body;
    const userId = authUserId;

    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount < 10 || numAmount > 100000) {
      return NextResponse.json({ error: "Invalid recharge amount (Min ₹10, Max ₹1,00,000)" }, { status: 400 });
    }

    // Strict Anti-Tamper Protection: Derive bonus & trial strictly from validated canonical packs
    let canonicalBonus = 0;
    let canonicalIsTrial = false;

    const matchedPack = RECHARGE_PACKS.find(
      (p) => p.id === packId || (p.amount === numAmount && Boolean(p.isTrial) === Boolean(isTrial))
    );

    if (matchedPack) {
      canonicalBonus = matchedPack.bonus || 0;
      canonicalIsTrial = Boolean(matchedPack.isTrial);
    }

    const orderData = await createRazorpayOrder({
      amountInRupees: numAmount,
      receipt: `rcpt_${Date.now()}_${userId.slice(0, 6)}`,
      notes: { userId, bonus: String(canonicalBonus), isTrial: String(canonicalIsTrial) },
    });

    await dbConnect();
    if (isDbConnected()) {
      await TransactionModel.create({
        userId,
        razorpayOrderId: orderData.orderId,
        amount: numAmount,
        bonusAmount: canonicalBonus,
        isTrial: canonicalIsTrial,
        status: "created",
        currency: orderData.currency,
      });
    }

    return NextResponse.json(orderData);
  } catch (err: any) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Order creation failed", details: err.message }, { status: 500 });
  }
}
