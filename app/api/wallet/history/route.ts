import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { TransactionModel, CallSessionModel, memoryFallbackStore } from "@/src/lib/db/models";

/**
 * GET /api/wallet/history → real wallet ledger for the signed-in user:
 * Razorpay recharges (TransactionModel) merged with live-call deductions (CallSessionModel).
 */
export async function GET(_req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();
    if (isDbConnected()) {
      const [txns, calls] = await Promise.all([
        TransactionModel.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
        CallSessionModel.find({ userId, totalDeducted: { $gt: 0 } })
          .sort({ startTime: -1 })
          .limit(50)
          .lean(),
      ]);

      const history = [
        ...txns.map((t: any) => ({
          id: String(t._id),
          type: t.status === "paid" ? "Recharge" : "Order Created",
          date: new Date(t.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
          amount: `${t.status === "paid" ? "+" : "±"} ₹${t.amount}`,
          paymentMethod: t.paymentMethod || "Razorpay",
          status: t.status === "paid" ? "Successful" : t.status,
          bonus: t.bonusAmount > 0 ? `₹${t.bonusAmount} Bonus` : "-",
        })),
        ...calls.map((c: any) => ({
          id: String(c._id),
          type: "Call Deduction",
          date: new Date(c.startTime).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
          amount: `- ₹${c.totalDeducted}`,
          paymentMethod: `${c.counsellorSlug} (${Math.max(1, Math.round(c.durationSeconds / 60))} mins)`,
          status: c.status === "completed" ? "Completed" : c.status,
          bonus: "-",
        })),
      ]
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, 50);

      return NextResponse.json({ history, isDatabaseConnected: true });
    }

    // In-memory fallback
    const txns = memoryFallbackStore.transactions.get(userId) || [];
    const calls = memoryFallbackStore.calls.filter((c: any) => c.userId === userId);
    const history = [
      ...txns.map((t: any) => ({
        id: String(t.id || t._id),
        type: "Recharge",
        date: t.date || new Date().toLocaleDateString("en-IN"),
        amount: `+ ₹${t.amount ?? 0}`,
        paymentMethod: t.paymentMethod || "Razorpay",
        status: "Successful",
        bonus: t.bonus ? `₹${t.bonus} Bonus` : "-",
      })),
      ...calls.map((c: any) => ({
        id: String(c.id || c._id),
        type: "Call Deduction",
        date: c.date || new Date().toLocaleDateString("en-IN"),
        amount: `- ₹${c.totalDeducted ?? 0}`,
        paymentMethod: `${c.counsellorSlug ?? "astrologer"}`,
        status: "Completed",
        bonus: "-",
      })),
    ].slice(0, 50);

    return NextResponse.json({ history, isDatabaseConnected: false });
  } catch (err: any) {
    console.error("[wallet/history GET]", err.message);
    return NextResponse.json({ error: "Failed to fetch wallet history" }, { status: 500 });
  }
}
