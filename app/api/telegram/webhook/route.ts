import { NextRequest, NextResponse } from "next/server";
import {
  sendTelegramMessage,
  editTelegramMessage,
  answerCallbackQuery,
  setTelegramWebhook,
  getTelegramWebhookInfo,
} from "@/src/lib/telegramBot/telegramApi";
import {
  isAuthorizedAdmin,
  getMainMenuPayload,
  getPlatformStats,
  getRevenueDetails,
  getUsersList,
  getUserDetail,
  addPaidCredits,
  deductPaidCredits,
  grantTrialPass,
  getLLMQuotaReport,
  toggleLLM,
  getSystemHealth,
  getHelpMessage,
} from "@/src/lib/telegramBot/adminCommands";

export async function POST(req: NextRequest) {
  try {
    const update = await req.json();

    // 1. Handle Inline Keyboard Button Clicks (Callback Query)
    if (update.callback_query) {
      const cb = update.callback_query;
      const chatId = cb.message?.chat?.id;
      const messageId = cb.message?.message_id;
      const data = cb.data;

      if (!chatId || !isAuthorizedAdmin(chatId)) {
        await answerCallbackQuery(cb.id, "Unauthorized");
        return NextResponse.json({ ok: true });
      }

      await answerCallbackQuery(cb.id);

      const backKeyboard = {
        inline_keyboard: [
          [
            { text: "🔄 Refresh", callback_data: data },
            { text: "🔙 Main Menu", callback_data: "admin_menu" },
          ],
        ],
      };

      if (data === "admin_menu") {
        const { text, replyMarkup } = getMainMenuPayload();
        await editTelegramMessage(chatId, messageId, text, { replyMarkup });
      } else if (data === "admin_stats") {
        const text = await getPlatformStats();
        await editTelegramMessage(chatId, messageId, text, { replyMarkup: backKeyboard });
      } else if (data === "admin_revenue") {
        const text = await getRevenueDetails();
        await editTelegramMessage(chatId, messageId, text, { replyMarkup: backKeyboard });
      } else if (data === "admin_users") {
        const text = await getUsersList();
        await editTelegramMessage(chatId, messageId, text, { replyMarkup: backKeyboard });
      } else if (data === "admin_llm") {
        const { text, replyMarkup } = getLLMQuotaReport();
        await editTelegramMessage(chatId, messageId, text, { replyMarkup });
      } else if (data === "admin_health") {
        const text = await getSystemHealth();
        await editTelegramMessage(chatId, messageId, text, { replyMarkup: backKeyboard });
      } else if (data === "admin_help") {
        const text = getHelpMessage();
        await editTelegramMessage(chatId, messageId, text, { replyMarkup: backKeyboard });
      }

      return NextResponse.json({ ok: true });
    }

    // 2. Handle Text Messages and Commands
    if (update.message && update.message.text) {
      const msg = update.message;
      const chatId = msg.chat.id;
      const rawText = msg.text.trim();

      // Authorization Guard
      if (!isAuthorizedAdmin(chatId)) {
        await sendTelegramMessage(
          chatId,
          `⛔ <b>Access Denied</b>\nThis bot is private to authorized AstroGuru administrators. Your Chat ID is: <code>${chatId}</code>`
        );
        return NextResponse.json({ ok: true });
      }

      const [command, ...args] = rawText.split(/\s+/);
      const cmd = command.toLowerCase();

      switch (cmd) {
        case "/start":
        case "/menu":
        case "/admin": {
          const { text, replyMarkup } = getMainMenuPayload();
          await sendTelegramMessage(chatId, text, { replyMarkup });
          break;
        }

        case "/stats": {
          const text = await getPlatformStats();
          await sendTelegramMessage(chatId, text, {
            replyMarkup: {
              inline_keyboard: [[{ text: "🔄 Refresh", callback_data: "admin_stats" }]],
            },
          });
          break;
        }

        case "/revenue":
        case "/payments": {
          const text = await getRevenueDetails();
          await sendTelegramMessage(chatId, text, {
            replyMarkup: {
              inline_keyboard: [[{ text: "🔄 Refresh", callback_data: "admin_revenue" }]],
            },
          });
          break;
        }

        case "/users": {
          const query = args.join(" ");
          const text = await getUsersList(query);
          await sendTelegramMessage(chatId, text);
          break;
        }

        case "/user": {
          const target = args[0];
          if (!target) {
            await sendTelegramMessage(
              chatId,
              `⚠️ <b>Usage:</b> <code>/user &lt;userId_or_name&gt;</code>`
            );
          } else {
            const text = await getUserDetail(target);
            await sendTelegramMessage(chatId, text);
          }
          break;
        }

        case "/addcredit": {
          const targetUserId = args[0];
          const amount = Number(args[1]);
          const text = await addPaidCredits(targetUserId, amount);
          await sendTelegramMessage(chatId, text);
          break;
        }

        case "/deductcredit": {
          const targetUserId = args[0];
          const amount = Number(args[1]);
          const text = await deductPaidCredits(targetUserId, amount);
          await sendTelegramMessage(chatId, text);
          break;
        }

        case "/granttrial": {
          const targetUserId = args[0];
          const hours = Number(args[1]) || 5;
          const text = await grantTrialPass(targetUserId, hours);
          await sendTelegramMessage(chatId, text);
          break;
        }

        case "/llm":
        case "/quota": {
          const { text, replyMarkup } = getLLMQuotaReport();
          await sendTelegramMessage(chatId, text, { replyMarkup });
          break;
        }

        case "/enablellm": {
          const provider = args[0];
          if (!provider) {
            await sendTelegramMessage(chatId, `⚠️ <b>Usage:</b> <code>/enablellm &lt;provider&gt;</code>`);
          } else {
            const text = toggleLLM(provider, true);
            await sendTelegramMessage(chatId, text);
          }
          break;
        }

        case "/disablellm": {
          const provider = args[0];
          if (!provider) {
            await sendTelegramMessage(chatId, `⚠️ <b>Usage:</b> <code>/disablellm &lt;provider&gt;</code>`);
          } else {
            const text = toggleLLM(provider, false);
            await sendTelegramMessage(chatId, text);
          }
          break;
        }

        case "/health": {
          const text = await getSystemHealth();
          await sendTelegramMessage(chatId, text);
          break;
        }

        case "/help": {
          const text = getHelpMessage();
          await sendTelegramMessage(chatId, text);
          break;
        }

        default: {
          // If admin types a raw userId, look it up automatically
          if (rawText.startsWith("user_") || rawText.length >= 20) {
            const text = await getUserDetail(rawText);
            await sendTelegramMessage(chatId, text);
          } else {
            await sendTelegramMessage(
              chatId,
              `❓ Unknown command <code>${rawText}</code>. Type <code>/menu</code> or <code>/help</code> for available actions.`
            );
          }
          break;
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("[Telegram Webhook] Error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

// GET handler: Webhook diagnosis & self-registration
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action");

  if (action === "setup") {
    const origin =
      process.env.NEXT_PUBLIC_APP_URL || "https://astroguru.sitekraft.dev";
    const webhookUrl = `${origin}/api/telegram/webhook`;
    const result = await setTelegramWebhook(webhookUrl);
    return NextResponse.json({ webhookUrl, result });
  }

  const info = await getTelegramWebhookInfo();
  return NextResponse.json({
    status: "Telegram Admin Sentinel Online",
    info,
  });
}
