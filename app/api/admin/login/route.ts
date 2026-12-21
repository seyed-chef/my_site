import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminLoginConfigured,
  checkCredentials,
  checkLoginThrottle,
  clearFailedLogins,
  createSessionToken,
  recordFailedLogin,
  sessionCookieOptions,
} from "@/lib/auth";
import { jsonError, readJson } from "@/lib/api";
import { clientKey, rateLimit, sameOrigin } from "@/lib/rate-limit";
import { z } from "zod";

export const runtime = "nodejs";

const loginSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const ip = clientKey(request);
  if (!rateLimit(`login-ip:${ip}`, 20, 15 * 60 * 1000)) {
    return jsonError("تلاش‌های زیاد. چند دقیقه بعد دوباره امتحان کنید.", 429);
  }
  if (!adminLoginConfigured()) {
    return jsonError("ورود مدیر پیکربندی نشده است. ADMIN_PASSWORD را تنظیم کنید.", 503);
  }
  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("نام کاربری و رمز عبور را وارد کنید", 422);

  const key = `${ip}:${parsed.data.username}`;
  if (!checkLoginThrottle(key)) {
    return jsonError("تلاش‌های ناموفق زیاد است. ۱۰ دقیقه بعد دوباره امتحان کنید.", 429);
  }

  if (!checkCredentials(parsed.data.username, parsed.data.password)) {
    recordFailedLogin(key);
    return jsonError("نام کاربری یا رمز عبور درست نیست", 401);
  }

  clearFailedLogins(key);
  const token = createSessionToken(parsed.data.username);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, token, sessionCookieOptions);
  return response;
}
