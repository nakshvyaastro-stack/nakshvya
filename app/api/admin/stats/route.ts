import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import {
  UserModel,
  TransactionModel,
  AstrologerModel,
  CallSessionModel,
  ChatMessageModel,
  PayoutRequestModel,
  SiteVisitorModel,
  memoryFallbackStore,
} from "@/src/lib/db/models";
import { requireAdmin } from "@/src/lib/auth/adminAuth";

export async function GET(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const { isConnected } = await connectToDatabase();

    let totalUsers = 0;
    let newUsersThisWeek = 0;
    let totalRevenue = 0;
    let activeCalls = 0;
    let totalAstros = 0;
    let pendingPayouts = 0;
    let totalChatMessages = 0;
    let totalVisits = 0;
    let uniqueVisitors = 0;
    let todayUniqueVisitors = 0;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    if (isConnected) {
      totalUsers = await UserModel.countDocuments();
      newUsersThisWeek = await UserModel.countDocuments({
        createdAt: { $gte: sevenDaysAgo },
      });
      totalAstros = await AstrologerModel.countDocuments();
      activeCalls = await CallSessionModel.countDocuments({ status: "active" });
      pendingPayouts = await PayoutRequestModel.countDocuments({ status: "pending" });
      totalChatMessages = await ChatMessageModel.countDocuments();

      const paidTxs = await TransactionModel.aggregate([
        { $match: { status: "paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);
      if (paidTxs.length > 0) totalRevenue = Number(paidTxs[0].total) || 0;

      uniqueVisitors = await SiteVisitorModel.countDocuments();
      todayUniqueVisitors = await SiteVisitorModel.countDocuments({
        lastVisitedAt: { $gte: startOfDay },
      });
      const visitAgg = await SiteVisitorModel.aggregate([
        { $group: { _id: null, total: { $sum: "$visitCount" } } },
      ]);
      if (visitAgg.length > 0) totalVisits = Number(visitAgg[0].total) || 0;
    } else {
      const memUsers = Array.from(memoryFallbackStore.users.values());
      totalUsers = memUsers.length;
      newUsersThisWeek = memUsers.filter(
        (u: any) => u.createdAt && new Date(u.createdAt).getTime() >= sevenDaysAgo.getTime()
      ).length;
      totalAstros = memoryFallbackStore.astrologers.size;
      activeCalls = (memoryFallbackStore.calls || []).filter(
        (c: any) => c.status === "active"
      ).length;
      pendingPayouts = (memoryFallbackStore.payouts || []).filter(
        (p: any) => p.status === "pending"
      ).length;
      totalChatMessages = (memoryFallbackStore.chats || []).length;

      const visitors = Array.from(memoryFallbackStore.visitors.values());
      uniqueVisitors = visitors.length;
      todayUniqueVisitors = visitors.filter(
        (v) => new Date(v.lastVisitedAt).getTime() >= startOfDay.getTime()
      ).length;
      totalVisits = visitors.reduce((sum, v) => sum + (v.visitCount || 0), 0);
    }

    return NextResponse.json({
      status: "ok",
      stats: {
        totalUsers,
        newUsersThisWeek,
        totalRevenue,
        activeCalls,
        totalAstros,
        pendingPayouts,
        totalChatMessages,
        totalVisits,
        uniqueVisitors,
        todayUniqueVisitors,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch stats" }, { status: 500 });
  }
}
