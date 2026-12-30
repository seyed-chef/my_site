/* Admin alerts for new orders and messages.
 * Works with no extra dependency. Set either (or both) in the environment:
 *   TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID  -> Telegram message
 *   RESEND_API_KEY + NOTIFY_EMAIL          -> email through Resend
 * Without these variables the calls do nothing and never block the request.
 * Messages contain only a short notice and the order id, no customer data.
 */

const TIMEOUT_MS = 4000;

async function sendTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

async function sendEmail(subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      from: process.env.NOTIFY_FROM || "onboarding@resend.dev",
      to: [to],
      subject,
      text,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

/** Fire-and-forget alert. Never throws. */
export function notifyAdmin(subject: string, text: string): void {
  void Promise.allSettled([sendTelegram(`${subject}\n${text}`), sendEmail(subject, text)]).catch(
    () => undefined,
  );
}
