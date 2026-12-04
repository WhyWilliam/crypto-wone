import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) throw Error("Provide TELEGRAM_BOT_TOKEN to the bot process.");
delete process.env.TELEGRAM_BOT_TOKEN;
const configPath = resolve(".local/app-url.txt"),
  statusPath = resolve(".local/bot-status.json");
await mkdir(".local", { recursive: true });
const status = async (state) => {
  await writeFile(
    statusPath + ".tmp",
    JSON.stringify({
      pid: process.pid,
      at: new Date().toISOString(),
      ...state,
    }),
  );
  await rename(statusPath + ".tmp", statusPath);
};
async function api(method, body = {}) {
  const response = await fetch(
    "https://api.telegram.org/bot" + token + "/" + method,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(45000),
    },
  );
  const result = await response.json();
  if (!result.ok) {
    const e = new Error("Telegram " + method + " HTTP " + result.error_code);
    e.code = result.error_code;
    e.retry = result.parameters?.retry_after;
    throw e;
  }
  return result.result;
}
async function url() {
  const value = (
    process.env.WEBAPP_URL ??
    (await readFile(configPath, "utf8").catch(() => ""))
  ).trim();
  if (!value) return "";
  const parsed = new URL(value);
  if (parsed.protocol !== "https:") throw Error("HTTPS required");
  return parsed.href;
}
function guideUrl(app) {
  const target = new URL(app);
  target.searchParams.set("guide", "1");
  return target.href;
}
let username = "",
  offset = 0,
  menu = null,
  backoff = 1,
  initialized = false;
while (true) {
  try {
    if (!initialized) {
      const me = await api("getMe");
      username = me.username;
      const webhook = await api("getWebhookInfo");
      if (webhook.url) {
        await status({ state: "active-webhook", username });
        break;
      }
      await api("setMyCommands", {
        commands: [
          { command: "start", description: "Открыть CRYPTO WONE" },
          { command: "help", description: "Как работает симулятор" },
        ],
      });
      initialized = true;
    }
    const app = await url();
    if (app && app !== menu) {
      await api("setChatMenuButton", {
        menu_button: { type: "web_app", text: "Играть", web_app: { url: app } },
      });
      menu = app;
    }
    await status({ state: "polling", username, app });
    const updates = await api("getUpdates", {
      offset,
      timeout: 20,
      allowed_updates: ["message"],
    });
    for (const update of updates) {
      const msg = update.message;
      if (
        msg?.chat?.type === "private" &&
        /^\/(start|help)(?:@\w+)?(?:\s|$)/.test(msg.text ?? "")
      ) {
        const text = app
          ? "Добро пожаловать в WONE! Твой первый заказ уже открыт. Выбери работодателя, собери компоненты и получи первую игровую выплату. При первом входе игра предложит короткую инструкцию."
          : "CRYPTO WONE запускается. Игровая кнопка появится после публикации симулятора. Вернитесь с /start.";
        try {
          await api("sendMessage", {
            chat_id: msg.chat.id,
            text,
            ...(app
              ? {
                  reply_markup: {
                    inline_keyboard: [
                      [{ text: "Открыть WONE", web_app: { url: app } }],
                      [{ text: "Инструкция", web_app: { url: guideUrl(app) } }],
                    ],
                  },
                }
              : {}),
          });
        } catch (e) {
          if (e.code !== 403 && e.code !== 400) throw e;
        }
      }
      offset = update.update_id + 1;
    }
    backoff = 1;
  } catch (e) {
    const reason = e.code
      ? "Telegram " + e.code
      : e.cause?.code || e.name || "connection error";
    await status({ state: "error", reason, username });
    if (e.code === 401 || e.code === 404 || e.code === 409) {
      process.exitCode = 1;
      break;
    }
    await new Promise((r) =>
      setTimeout(r, 1000 * Math.max(e.retry ?? 0, backoff)),
    );
    backoff = Math.min(45, backoff * 2);
  }
}
