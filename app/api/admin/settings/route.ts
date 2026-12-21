import { NextResponse } from "next/server";
import { getSettings, saveSettings } from "@/lib/db";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { sameOrigin } from "@/lib/rate-limit";
import { firstIssue, settingsSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  return NextResponse.json({ ok: true, settings: getSettings() });
}

export async function PUT(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const parsed = settingsSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstIssue(parsed.error), 422);
  saveSettings(parsed.data);
  return NextResponse.json({ ok: true, settings: getSettings() });
}
