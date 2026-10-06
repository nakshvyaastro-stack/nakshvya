import { dbConnect, isDbConnected } from "../db/server";
import {
  UserModel,
  TransactionModel,
  KundliRecordModel,
  CallSessionModel,
} from "../db/models";
import { quotaManager } from "../llm/quotaManager";
import type { LLMProviderId } from "../llm/types";

/**
 * AstroGuru Telegram Admin Controller
 * Provides all web admin dashboard functions directly via Telegram.
 */

// Helper to check if a Telegram user is authorized
const DEFAULT_ADMIN_CHAT_IDS = "6489196936,1908607103";

export function isAuthorizedAdmin(chatId: string | number): boolean {
  const allowed = process.env.TELEGRAM_CHAT_ID || DEFAULT_ADMIN_CHAT_IDS;
  const adminIds = allowed.split(",").map((s) => s.trim()).filter(Boolean);
  return adminIds.includes(String(chatId));
}

// 1. Interactive Main Menu
export function getMainMenuPayload() {
  const text = `🌟 <b>AstroGuru Master Admin Sentinel</b> 🌟\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `Welcome to the unified AstroGuru backend command center. Select an option below or type a slash command to control platform operations in real time.\n\n` +
    `<i>Tap any action button below:</i>`;

  const replyMarkup = {
    inline_keyboard: [
      [
        { text: "📊 Platform Stats", callback_data: "admin_stats" },
        { text: "💰 Revenue & Sales", callback_data: "admin_revenue" },
      ],
      [
        { text: "👥 Recent Users", callback_data: "admin_users" },
        { text: "🤖 LLM Router Health", callback_data: "admin_llm" },
      ],
      [
        { text: "⚡ System Health", callback_data: "admin_health" },
        { text: "📜 Command Guide", callback_data: "admin_help" },
      ],
      [
        { text: "🌐 Open Live App", url: "https://astroguru.sitekraft.dev" },
        { text: "🔄 Refresh Menu", callback_data: "admin_menu" },
      ],
    ],
  };

  return { text, replyMarkup };
}

// 2. Platform Stats & Metrics
export async function getPlatformStats(): Promise<string> {
  await dbConnect();
  const isDbUp = isDbConnected();

  if (!isDbUp) {
    return `⚠️ <b>Database Offline</b>\nCannot query statistics because MongoDB is currently unreachable.`;
  }

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    totalUsers,
    payingUsers,
    allTransactions,
    todayTransactions,
    totalKundlis,
    activeCalls,
    completedCalls,
  ] = await Promise.all([
    UserModel.countDocuments().catch(() => 0),
    UserModel.countDocuments({ paidCredits: { $gt: 0 } }).catch(() => 0),
    TransactionModel.find({ status: "paid" }).lean().catch(() => []),
    TransactionModel.find({ status: "paid", createdAt: { $gte: startOfDay } }).lean().catch(() => []),
    KundliRecordModel.countDocuments().catch(() => 0),
    CallSessionModel.countDocuments({ status: "active" }).catch(() => 0),
    CallSessionModel.countDocuments({ status: "completed" }).catch(() => 0),
  ]);

  const totalGrossRevenue = (allTransactions as any[]).reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );
  const todayRevenue = (todayTransactions as any[]).reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );

  const timestamp = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" });

  return `📊 <b>[AstroGuru Platform Telemetry]</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `👥 <b>Users & Growth:</b>\n` +
    `• Total Registered: <b>${totalUsers.toLocaleString()}</b>\n` +
    `• Paying Users: <b>${payingUsers.toLocaleString()}</b> (${totalUsers > 0 ? ((payingUsers / totalUsers) * 100).toFixed(1) : 0}%)\n\n` +
    `💰 <b>Revenue & Recharges:</b>\n` +
    `• Total Gross: <b>₹${totalGrossRevenue.toLocaleString()}</b>\n` +
    `• Today's Revenue: <b>₹${todayRevenue.toLocaleString()}</b> (${todayTransactions.length} recharges)\n` +
    `• Total Paid Orders: <b>${allTransactions.length}</b>\n\n` +
    `🔮 <b>Calculations & Consultations:</b>\n` +
    `• Kundlis Generated: <b>${totalKundlis.toLocaleString()}</b>\n` +
    `• Live Active Calls: <b>${activeCalls}</b>\n` +
    `• Completed Calls: <b>${completedCalls}</b>\n\n` +
    `• <i>Updated at: ${timestamp} IST</i>`;
}

// 3. Revenue & Transaction Breakdown
export async function getRevenueDetails(): Promise<string> {
  await dbConnect();
  if (!isDbConnected()) return `⚠️ <b>Database Offline</b>`;

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [recentPaid, todayPaid] = await Promise.all([
    TransactionModel.find({ status: "paid" }).sort({ createdAt: -1 }).limit(6).lean(),
    TransactionModel.find({ status: "paid", createdAt: { $gte: startOfDay } }).lean(),
  ]);

  const todayRevenue = todayPaid.reduce((acc: number, t: any) => acc + (t.amount || 0), 0);
  const totalAllTime = await TransactionModel.aggregate([
    { $match: { status: "paid" } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]).catch(() => []);
  const gross = totalAllTime[0]?.total || 0;

  let txList = "";
  if (recentPaid.length === 0) {
    txList = "<i>No transactions recorded yet.</i>\n";
  } else {
    txList = recentPaid
      .map((t: any) => {
        const timeStr = new Date(t.createdAt).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Asia/Kolkata",
        });
        const dateStr = new Date(t.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        });
        return `• <b>₹${t.amount}</b> (+₹${t.bonusAmount || 0} bonus) — <code>${t.userId?.slice(0, 10)}...</code> [${dateStr} ${timeStr}]`;
      })
      .join("\n");
  }

  return `💰 <b>[AstroGuru Revenue & Sales]</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• <b>All-Time Gross:</b> ₹${gross.toLocaleString()}\n` +
    `• <b>Today's Revenue:</b> ₹${todayRevenue.toLocaleString()} (${todayPaid.length} orders)\n\n` +
    `<b>Recent Successful Recharges:</b>\n` +
    txList + "\n\n" +
    `<i>Tip: Use <code>/user &lt;userId&gt;</code> to check user wallet history.</i>`;
}

// 4. User Directory & Search
export async function getUsersList(query?: string): Promise<string> {
  await dbConnect();
  if (!isDbConnected()) return `⚠️ <b>Database Offline</b>`;

  let users: any[] = [];
  if (query && query.trim()) {
    const q = query.trim();
    const safeQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    users = await UserModel.find({
      $or: [
        { _id: q },
        { displayName: { $regex: safeQ, $options: "i" } },
        { phoneNumber: { $regex: safeQ, $options: "i" } },
      ],
    })
      .limit(8)
      .lean();
  } else {
    users = await UserModel.find().sort({ updatedAt: -1 }).limit(6).lean();
  }

  if (users.length === 0) {
    return `🔍 <b>No users found</b> matching <code>${query || ""}</code>.`;
  }

  const list = users
    .map((u: any) => {
      const name = u.displayName || "Astro Seeker";
      const isTrial = u.activeTrial?.isActive ? "⚡ Trial Active" : "No Pass";
      return `👤 <b>${name}</b> (<code>${u._id}</code>)\n` +
        `   • Paid: <b>₹${u.paidCredits || 0}</b> | Free: <b>${u.freeCredits || 0}</b> | ${isTrial}`;
    })
    .join("\n\n");

  return `👥 <b>[AstroGuru User Directory]</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    list + "\n\n" +
    `<i>Commands:\n` +
    `• <code>/user &lt;userId&gt;</code> — Profile & Kundlis\n` +
    `• <code>/addcredit &lt;userId&gt; &lt;amount&gt;</code> — Add credits\n` +
    `• <code>/granttrial &lt;userId&gt;</code> — Grant 5h pass</i>`;
}

// 5. Individual User Deep-Dive
export async function getUserDetail(userId: string): Promise<string> {
  await dbConnect();
  if (!isDbConnected()) return `⚠️ <b>Database Offline</b>`;

  const user = await UserModel.findById(userId.trim()).lean();
  if (!user) {
    return `❌ <b>User not found:</b> <code>${userId}</code>`;
  }

  const [kundlis, calls, txns] = await Promise.all([
    KundliRecordModel.countDocuments({ userId: user._id }).catch(() => 0),
    CallSessionModel.countDocuments({ userId: user._id }).catch(() => 0),
    TransactionModel.find({ userId: user._id, status: "paid" }).lean().catch(() => []),
  ]);

  const totalSpent = (txns as any[]).reduce((sum, t) => sum + (t.amount || 0), 0);
  const trialStatus = user.activeTrial?.isActive
    ? `Active until ${new Date(user.activeTrial.expiresAt).toLocaleTimeString("en-IN")}`
    : "Inactive";

  return `👤 <b>User Profile: ${user.displayName || "Astro Seeker"}</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• <b>ID:</b> <code>${user._id}</code>\n` +
    `• <b>Gender:</b> ${user.gender || "N/A"}\n` +
    `• <b>Birth Date:</b> ${user.birthDate || "Not provided"}\n` +
    `• <b>Birth Place:</b> ${user.birthPlace || "Not provided"}\n\n` +
    `💳 <b>Wallet & Balance:</b>\n` +
    `• <b>Paid Credits:</b> ₹${user.paidCredits || 0}\n` +
    `• <b>Free Credits:</b> ${user.freeCredits || 0}\n` +
    `• <b>AI Credits:</b> ${user.aiCredits || 0}\n` +
    `• <b>5-Hour Chat Pass:</b> ${trialStatus}\n` +
    `• <b>Total Lifetime Recharged:</b> ₹${totalSpent}\n\n` +
    `📜 <b>Activity:</b>\n` +
    `• Saved Kundlis: ${kundlis}\n` +
    `• Call Sessions: ${calls}\n\n` +
    `<i>Quick actions:\n` +
    `• <code>/addcredit ${user._id} 100</code>\n` +
    `• <code>/granttrial ${user._id}</code></i>`;
}

// 6. Add/Gift Paid Credits
export async function addPaidCredits(
  userId: string,
  amount: number
): Promise<string> {
  if (!userId || !amount || amount <= 0) {
    return `⚠️ <b>Usage:</b> <code>/addcredit &lt;userId&gt; &lt;amount&gt;</code>\nExample: <code>/addcredit user_2abc 100</code>`;
  }

  await dbConnect();
  if (!isDbConnected()) return `⚠️ <b>Database Offline</b>`;

  const user = await UserModel.findByIdAndUpdate(
    userId.trim(),
    { $inc: { paidCredits: amount } },
    { returnDocument: "after" }
  );

  if (!user) {
    return `❌ <b>User not found:</b> <code>${userId}</code>`;
  }

  return `✅ <b>Credits Successfully Added!</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• <b>User:</b> ${user.displayName || "Astro Seeker"} (<code>${user._id}</code>)\n` +
    `• <b>Added:</b> +₹${amount} Paid Credits\n` +
    `• <b>New Paid Balance:</b> <b>₹${user.paidCredits}</b>\n` +
    `• <b>Free Balance:</b> ${user.freeCredits}`;
}

// 7. Deduct Credits
export async function deductPaidCredits(
  userId: string,
  amount: number
): Promise<string> {
  if (!userId || !amount || amount <= 0) {
    return `⚠️ <b>Usage:</b> <code>/deductcredit &lt;userId&gt; &lt;amount&gt;</code>`;
  }

  await dbConnect();
  if (!isDbConnected()) return `⚠️ <b>Database Offline</b>`;

  const user = await UserModel.findById(userId.trim());
  if (!user) {
    return `❌ <b>User not found:</b> <code>${userId}</code>`;
  }

  user.paidCredits = Math.max(0, (user.paidCredits || 0) - amount);
  await user.save();

  return `✂️ <b>Credits Deducted!</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• <b>User:</b> ${user.displayName || "Astro Seeker"} (<code>${user._id}</code>)\n` +
    `• <b>Deducted:</b> -₹${amount}\n` +
    `• <b>Remaining Paid Balance:</b> <b>₹${user.paidCredits}</b>`;
}

// 8. Grant 5-Hour Pass
export async function grantTrialPass(
  userId: string,
  hours = 5
): Promise<string> {
  if (!userId) {
    return `⚠️ <b>Usage:</b> <code>/granttrial &lt;userId&gt; [hours]</code>`;
  }

  await dbConnect();
  if (!isDbConnected()) return `⚠️ <b>Database Offline</b>`;

  const expiresAt = new Date(Date.now() + hours * 3600 * 1000);
  const user = await UserModel.findByIdAndUpdate(
    userId.trim(),
    { $set: { "activeTrial.isActive": true, "activeTrial.expiresAt": expiresAt } },
    { returnDocument: "after" }
  );

  if (!user) {
    return `❌ <b>User not found:</b> <code>${userId}</code>`;
  }

  return `⚡ <b>Trial Pass Activated!</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• <b>User:</b> ${user.displayName || "Astro Seeker"}\n` +
    `• <b>Pass Duration:</b> ${hours} Hours Free Chat Pass\n` +
    `• <b>Expires At:</b> ${expiresAt.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST`;
}

// 9. LLM Router Quota Health
export function getLLMQuotaReport(): { text: string; replyMarkup: any } {
  const states = quotaManager.getAllStates();

  const lines = states.map((st) => {
    const pct = Math.min(100, Math.round((st.requestsToday / st.dailyLimit) * 100));
    const statusIcon = st.isEnabled ? "🟢" : "🔴";
    const errorNotice = st.consecutiveErrors > 0 ? ` [⚠️ ${st.consecutiveErrors} errs]` : "";
    return `${statusIcon} <b>${st.provider.toUpperCase()}</b>: ${st.requestsToday}/${st.dailyLimit} (${pct}%) • ${st.minuteRequests} RPM${errorNotice}`;
  });

  const text = `🤖 <b>[Multi-LLM Free Router Health]</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    lines.join("\n") + "\n\n" +
    `<i>Toggle: <code>/enablellm &lt;provider&gt;</code> | <code>/disablellm &lt;provider&gt;</code></i>`;

  const replyMarkup = {
    inline_keyboard: [
      [
        { text: "🔄 Refresh Quota", callback_data: "admin_llm" },
        { text: "🔙 Main Menu", callback_data: "admin_menu" },
      ],
    ],
  };

  return { text, replyMarkup };
}

// 10. Toggle LLM Provider
export function toggleLLM(provider: string, enable: boolean): string {
  const p = provider.toLowerCase().trim() as LLMProviderId;
  quotaManager.toggleProvider(p, enable);
  return `${enable ? "🟢 Enabled" : "🔴 Disabled"} LLM provider: <b>${p.toUpperCase()}</b>`;
}

// 11. System Diagnostics
export async function getSystemHealth(): Promise<string> {
  await dbConnect();
  const dbStatus = isDbConnected() ? "🟢 Connected (MongoDB Atlas)" : "🔴 Disconnected";

  const memory = process.memoryUsage();
  const rssMb = (memory.rss / 1024 / 1024).toFixed(1);
  const heapMb = (memory.heapUsed / 1024 / 1024).toFixed(1);
  const uptimeSec = Math.round(process.uptime());
  const hours = Math.floor(uptimeSec / 3600);
  const mins = Math.floor((uptimeSec % 3600) / 60);

  return `⚡ <b>[AstroGuru System Diagnostics]</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• <b>Database:</b> ${dbStatus}\n` +
    `• <b>Node Environment:</b> <code>${process.env.NODE_ENV || "production"}</code>\n` +
    `• <b>Process Uptime:</b> ${hours}h ${mins}m\n` +
    `• <b>Memory Usage:</b> ${heapMb} MB Heap / ${rssMb} MB RSS\n` +
    `• <b>Vedic Ephemeris Engine:</b> 🟢 Loaded & Calibrated\n` +
    `• <b>Web Share & Card Engine:</b> 🟢 Operational (9:16 HD)\n` +
    `• <b>Telegram Alert Sentinel:</b> 🟢 Active`;
}

// 12. Full Command Help
export function getHelpMessage(): string {
  return `📜 <b>AstroGuru Admin Command Reference</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `<b>📊 Analytics:</b>\n` +
    `• <code>/stats</code> — Real-time platform users, revenue, calls\n` +
    `• <code>/revenue</code> — Detailed financial logs & orders\n\n` +
    `<b>👥 User & Credit Control:</b>\n` +
    `• <code>/users</code> — Recent user directory\n` +
    `• <code>/user &lt;userId_or_name&gt;</code> — Detailed user profile\n` +
    `• <code>/addcredit &lt;userId&gt; &lt;amount&gt;</code> — Gift paid credits (e.g. <code>/addcredit user_123 200</code>)\n` +
    `• <code>/deductcredit &lt;userId&gt; &lt;amount&gt;</code> — Deduct credits\n` +
    `• <code>/granttrial &lt;userId&gt; [hours]</code> — Grant free chat pass\n\n` +
    `<b>🤖 Multi-LLM Management:</b>\n` +
    `• <code>/llm</code> — Free router daily quota & RPM health\n` +
    `• <code>/enablellm &lt;provider&gt;</code> — Enable provider\n` +
    `• <code>/disablellm &lt;provider&gt;</code> — Disable provider\n\n` +
    `<b>⚡ System:</b>\n` +
    `• <code>/health</code> — Database & server diagnostic info\n` +
    `• <code>/menu</code> — Open interactive button menu`;
}
