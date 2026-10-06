/**
 * AstroGuru Telegram Alert Sentinel
 * 
 * Delivers real-time notifications for:
 * 1. LLM Quota Exhaustion / Rate Limits / Fallback Triggered (actionable replacement alert)
 * 2. Traffic activity (New Kundli calculations, Consultations started)
 * 3. Successful Payments & Wallet Recharges
 * 4. Critical system errors & unhandled exceptions
 */

interface AlertCooldownEntry {
  lastSent: number;
}

const alertCooldowns = new Map<string, AlertCooldownEntry>();
const COOLDOWN_MS = 45 * 1000; // 45 seconds cooldown for identical alerts to prevent spam

const DEFAULT_TELEGRAM_BOT_TOKEN = "8970080991:AAFkWlUr-flbcYSbFe1dfmFHJkJ66v1sRr0";
const DEFAULT_TELEGRAM_CHAT_ID = "6489196936,1908607103";

export async function sendTelegramAlert(messageHtml: string, cooldownKey?: string): Promise<boolean> {
  const token = (process.env.TELEGRAM_BOT_TOKEN || DEFAULT_TELEGRAM_BOT_TOKEN).trim();
  const rawChatIds = (process.env.TELEGRAM_CHAT_ID || DEFAULT_TELEGRAM_CHAT_ID).trim();

  if (!token || !rawChatIds) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[Telegram Sentinel (Simulated)]:\n" + messageHtml);
    }
    return false;
  }

  // Support single or multiple comma-separated chat IDs (e.g. "6489196936,1908607103")
  const chatIds = rawChatIds
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (chatIds.length === 0) {
    return false;
  }

  // Check cooldown if key is specified
  if (cooldownKey) {
    const existing = alertCooldowns.get(cooldownKey);
    const now = Date.now();
    if (existing && now - existing.lastSent < COOLDOWN_MS) {
      return false; // Skip redundant alert
    }
    alertCooldowns.set(cooldownKey, { lastSent: now });
  }

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const dispatches = chatIds.map(async (cid) => {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: cid,
          text: messageHtml,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      });
      const data = await response.json();
      return data.ok === true;
    });

    const results = await Promise.allSettled(dispatches);
    return results.some((r) => r.status === "fulfilled" && r.value === true);
  } catch (err: any) {
    console.error("[Telegram Sentinel] Failed to dispatch alert:", err?.message || err);
    return false;
  }
}

/**
 * 1. LLM Quota Alert: Triggers when an LLM provider fails due to 429, quota exhaustion, or invalid keys.
 * Gives immediate notice so admin can rotate/replace keys before all providers fail.
 */
export function notifyLLMQuotaWarning(params: {
  failedProvider: string;
  error: string;
  fallbackProvider?: string;
  taskType?: string;
}): Promise<boolean> {
  const cooldownKey = `llm_quota_${params.failedProvider}`;
  const timestamp = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" });

  const message = `🚨 <b>[AstroGuru LLM Alert] Quota Limit / Error Hit!</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• <b>Failed Provider:</b> <code>${escapeHtml(params.failedProvider)}</code>\n` +
    `• <b>Error Details:</b> <i>${escapeHtml(params.error.slice(0, 180))}</i>\n` +
    (params.fallbackProvider ? `• <b>Fallback Provider:</b> <code>${escapeHtml(params.fallbackProvider)}</code>\n` : "") +
    (params.taskType ? `• <b>Task Type:</b> ${escapeHtml(params.taskType)}\n` : "") +
    `• <b>Time:</b> ${timestamp} IST\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `⚠️ <b>Action Required:</b> Provider has been degraded or rate-limited. Please check or rotate API keys in environment variables if quota is exhausted.`;

  return sendTelegramAlert(message, cooldownKey).catch(() => false);
}

/**
 * 2. Traffic Activity Alert: Kundli generations, Gun Milan, Chat sessions
 */
export function notifyTrafficEvent(params: {
  eventType: "NEW_KUNDLI" | "GUN_MILAN" | "CONSULTATION_STARTED" | "USER_SIGNUP";
  title: string;
  details: Record<string, any>;
}): Promise<boolean> {
  const icons: Record<string, string> = {
    NEW_KUNDLI: "🌟",
    GUN_MILAN: "💍",
    CONSULTATION_STARTED: "💬",
    USER_SIGNUP: "👤",
  };

  const icon = icons[params.eventType] || "📈";
  const timestamp = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" });

  const detailLines = Object.entries(params.details)
    .filter(([_, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `• <b>${formatKey(k)}:</b> ${escapeHtml(String(v))}`)
    .join("\n");

  const message = `${icon} <b>[AstroGuru Traffic] ${escapeHtml(params.title)}</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    detailLines + "\n" +
    `• <b>Time:</b> ${timestamp} IST`;

  return sendTelegramAlert(message).catch(() => false);
}

/**
 * 3. Payment Received Alert: Instant notice of wallet recharge
 */
export function notifyPaymentReceived(params: {
  orderId: string;
  amount: number;
  packName: string;
  userId?: string;
  creditsAdded?: number;
}): Promise<boolean> {
  const timestamp = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" });

  const message = `💰 <b>[AstroGuru Payment] Recharge Successful!</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• <b>Amount:</b> ₹${params.amount}\n` +
    `• <b>Pack:</b> <b>${escapeHtml(params.packName)}</b>\n` +
    (params.creditsAdded ? `• <b>Credits Added:</b> +${params.creditsAdded} Credits\n` : "") +
    `• <b>Order ID:</b> <code>${escapeHtml(params.orderId)}</code>\n` +
    (params.userId ? `• <b>User ID:</b> <code>${escapeHtml(params.userId)}</code>\n` : "") +
    `• <b>Time:</b> ${timestamp} IST\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `🎉 Revenue event verified successfully.`;

  return sendTelegramAlert(message).catch(() => false);
}

/**
 * 4. Critical Error Alert: Unhandled API exceptions
 */
export function notifyCriticalSystemIssue(params: {
  module: string;
  error: string;
  details?: any;
}): Promise<boolean> {
  const cooldownKey = `crit_err_${params.module}`;
  const timestamp = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" });

  const message = `🔥 <b>[AstroGuru System Alert] Critical Exception</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `• <b>Module:</b> <code>${escapeHtml(params.module)}</code>\n` +
    `• <b>Error:</b> <i>${escapeHtml(params.error.slice(0, 220))}</i>\n` +
    `• <b>Time:</b> ${timestamp} IST\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `⚠️ Counter-measure needed: investigate endpoint logs immediately.`;

  return sendTelegramAlert(message, cooldownKey).catch(() => false);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}
