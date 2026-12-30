import { getDb } from "./db";

/*
 * Rate counters live in the database so a server restart or sleep does not
 * reset them, and every server instance shares the same numbers.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const db = getDb();
  const now = Date.now();
  const tx = db.transaction(() => {
    const row = db
      .prepare("SELECT count, reset_at FROM rate_limits WHERE key = ?")
      .get(key) as { count: number; reset_at: number } | undefined;
    if (!row || row.reset_at < now) {
      db.prepare(
        `INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = excluded.reset_at`,
      ).run(key, now + windowMs);
      return true;
    }
    if (row.count >= limit) return false;
    db.prepare("UPDATE rate_limits SET count = count + 1 WHERE key = ?").run(key);
    return true;
  });
  return tx();
}

/* Cleanup of expired counters, called at most once per hour per process. */
let lastCleanup = 0;
export function cleanupRateLimits(): void {
  const now = Date.now();
  if (now - lastCleanup < 60 * 60 * 1000) return;
  lastCleanup = now;
  try {
    getDb().prepare("DELETE FROM rate_limits WHERE reset_at < ?").run(now);
  } catch {
    /* ignore */
  }
}

/**
 * Real client IP. Proxies append the address they saw to the end of
 * X-Forwarded-For, so anything a client puts in front of it is ignored.
 */
export function clientKey(request: Request): string {
  const direct =
    request.headers.get("cf-connecting-ip") || request.headers.get("x-real-ip");
  if (direct) return direct.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  const parts = forwarded
    ?.split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  return parts?.length ? parts[parts.length - 1] : "local";
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const host = request.headers.get("host");
    return Boolean(host && originHost === host);
  } catch {
    return false;
  }
}
