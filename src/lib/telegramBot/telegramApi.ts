/**
 * AstroGuru Telegram Bot API Wrapper
 * Full support for sending messages, inline keyboard markup, editing messages, and managing webhooks.
 */

const DEFAULT_TELEGRAM_BOT_TOKEN = "8970080991:AAFkWlUr-flbcYSbFe1dfmFHJkJ66v1sRr0";

export function getBotToken(): string {
  return (process.env.TELEGRAM_BOT_TOKEN || DEFAULT_TELEGRAM_BOT_TOKEN).trim();
}

export interface InlineKeyboardButton {
  text: string;
  callback_data?: string;
  url?: string;
}

export interface SendMessageOptions {
  replyMarkup?: {
    inline_keyboard?: InlineKeyboardButton[][];
  };
  parseMode?: "HTML" | "Markdown" | "MarkdownV2";
  disableWebPagePreview?: boolean;
}

export async function sendTelegramMessage(
  chatId: string | number,
  text: string,
  options: SendMessageOptions = {}
): Promise<{ ok: boolean; result?: any; error?: string }> {
  const token = getBotToken();
  if (!token) return { ok: false, error: "TELEGRAM_BOT_TOKEN not configured" };

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const payload: Record<string, any> = {
      chat_id: chatId,
      text,
      parse_mode: options.parseMode || "HTML",
      disable_web_page_preview: options.disableWebPagePreview !== false,
    };

    if (options.replyMarkup) {
      payload.reply_markup = options.replyMarkup;
    }

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return { ok: data.ok, result: data.result, error: data.description };
  } catch (err: any) {
    console.error("[TelegramBot] sendTelegramMessage error:", err);
    return { ok: false, error: err.message };
  }
}

export async function editTelegramMessage(
  chatId: string | number,
  messageId: number,
  text: string,
  options: SendMessageOptions = {}
): Promise<{ ok: boolean; result?: any; error?: string }> {
  const token = getBotToken();
  if (!token) return { ok: false, error: "TELEGRAM_BOT_TOKEN not configured" };

  try {
    const url = `https://api.telegram.org/bot${token}/editMessageText`;
    const payload: Record<string, any> = {
      chat_id: chatId,
      message_id: messageId,
      text,
      parse_mode: options.parseMode || "HTML",
      disable_web_page_preview: options.disableWebPagePreview !== false,
    };

    if (options.replyMarkup) {
      payload.reply_markup = options.replyMarkup;
    }

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return { ok: data.ok, result: data.result, error: data.description };
  } catch (err: any) {
    console.error("[TelegramBot] editTelegramMessage error:", err);
    return { ok: false, error: err.message };
  }
}

export async function answerCallbackQuery(
  callbackQueryId: string,
  text?: string
): Promise<boolean> {
  const token = getBotToken();
  if (!token) return false;

  try {
    const url = `https://api.telegram.org/bot${token}/answerCallbackQuery`;
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        callback_query_id: callbackQueryId,
        text,
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export async function setTelegramWebhook(
  webhookUrl: string,
  secretToken?: string
): Promise<{ ok: boolean; description?: string }> {
  const token = getBotToken();
  if (!token) return { ok: false, description: "No bot token" };

  try {
    const url = `https://api.telegram.org/bot${token}/setWebhook`;
    const body: Record<string, any> = {
      url: webhookUrl,
      drop_pending_updates: false,
      allowed_updates: ["message", "callback_query"],
    };
    if (secretToken) body.secret_token = secretToken;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return await res.json();
  } catch (err: any) {
    return { ok: false, description: err.message };
  }
}

export async function getTelegramWebhookInfo(): Promise<any> {
  const token = getBotToken();
  if (!token) return null;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
    return await res.json();
  } catch {
    return null;
  }
}
