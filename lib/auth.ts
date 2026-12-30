import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "shs_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

/* Without SESSION_SECRET the session key is random for this process only:
 * no hardcoded fallback exists, so a leaked source can never sign a cookie.
 * Sessions simply expire on restart until SESSION_SECRET is set. */
let ephemeralSecret: string | null = null;

function sessionSecret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (!ephemeralSecret) ephemeralSecret = crypto.randomBytes(32).toString("hex");
  return ephemeralSecret;
}

function adminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "",
  };
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) {
    // Still compare to keep timing close.
    crypto.timingSafeEqual(ab, ab);
    return false;
  }
  return crypto.timingSafeEqual(ab, bb);
}

export function checkCredentials(username: string, password: string): boolean {
  const creds = adminCredentials();
  if (!creds.password) return false;
  return safeEqual(username, creds.username) && safeEqual(password, creds.password);
}

export function adminLoginConfigured(): boolean {
  return Boolean(adminCredentials().password);
}

function sign(data: string): string {
  return crypto.createHmac("sha256", sessionSecret()).update(data).digest("base64url");
}

export function createSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  if (signature.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      u?: string;
      exp?: number;
    };
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return false;
    return parsed.u === adminCredentials().username;
  } catch {
    return false;
  }
}

/* Secure cookies only when the public URL is not plain HTTP, so a local
 * production preview on http://127.0.0.1 can still log in while any HTTPS
 * deployment gets the Secure flag (also when no URL is set). */
export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure:
    process.env.NODE_ENV === "production" &&
    !(process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("http://"),
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};

export async function isAdminRequest(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

/* Simple in-memory login throttle */
const attempts = new Map<string, { count: number; resetAt: number }>();

export function checkLoginThrottle(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry) return true;
  if (entry.resetAt < now) {
    attempts.delete(key);
    return true;
  }
  return entry.count < 8;
}

export function recordFailedLogin(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLogins(key: string) {
  attempts.delete(key);
}
