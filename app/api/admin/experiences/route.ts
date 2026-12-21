import { NextResponse } from "next/server";
import { createExperience, listExperiences } from "@/lib/db";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { sameOrigin } from "@/lib/rate-limit";
import { experienceInputSchema, firstIssue } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  return NextResponse.json({ ok: true, experiences: listExperiences() });
}

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const parsed = experienceInputSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstIssue(parsed.error), 422);
  const id = createExperience(parsed.data);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
