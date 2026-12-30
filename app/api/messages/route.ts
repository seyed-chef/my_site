import { NextResponse } from "next/server";
import { createMessage, listMessages } from "@/lib/db";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { clientKey, cleanupRateLimits, rateLimit, sameOrigin } from "@/lib/rate-limit";
import { notifyAdmin } from "@/lib/notify";
import { firstIssue, messageSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  return NextResponse.json({ ok: true, messages: listMessages() });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  cleanupRateLimits();
  if (!rateLimit(`message:${clientKey(request)}`, 5, 10 * 60 * 1000)) {
    return jsonError("تعداد پیام‌ها زیاد است. کمی بعد دوباره تلاش کنید.", 429);
  }
  const raw = await readJson(request);
  if (raw && typeof raw === "object" && "website" in raw) {
    const trap = (raw as { website?: unknown }).website;
    if (typeof trap === "string" && trap.trim() !== "") {
      return jsonError("درخواست نامعتبر است", 400);
    }
  }
  const parsed = messageSchema.safeParse(raw);
  if (!parsed.success) return jsonError(firstIssue(parsed.error), 422);
  try {
    const { name, email, phone, subject, body } = parsed.data;
    const id = createMessage({ name, email, phone, subject, body });
    const quick = subject === "درخواست سریع";
    notifyAdmin(quick ? "درخواست سریع جدید" : "پیام جدید در سایت", `شماره پیام: ${id}`);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("message create failed", error);
    return jsonError("ارسال پیام انجام نشد. لطفاً دوباره تلاش کنید.", 500);
  }
}
