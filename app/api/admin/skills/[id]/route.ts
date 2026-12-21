import { NextResponse } from "next/server";
import { deleteSkill, updateSkill } from "@/lib/db";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { sameOrigin } from "@/lib/rate-limit";
import { firstIssue, skillInputSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  const parsed = skillInputSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstIssue(parsed.error), 422);
  if (!updateSkill(Number(id), parsed.data)) return jsonError("مهارت پیدا نشد", 404);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  if (!deleteSkill(Number(id))) return jsonError("مهارت پیدا نشد", 404);
  return NextResponse.json({ ok: true });
}
