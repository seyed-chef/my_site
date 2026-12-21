import { NextResponse } from "next/server";
import { getProjectById, hideProject, updateProject } from "@/lib/db";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { sameOrigin } from "@/lib/rate-limit";
import { firstIssue, projectInputSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await ctx.params;
  const project = getProjectById(Number(id));
  if (!project) return jsonError("پروژه پیدا نشد", 404);
  return NextResponse.json({ ok: true, project });
}

export async function PUT(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  const parsed = projectInputSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstIssue(parsed.error), 422);
  try {
    const ok = updateProject(Number(id), parsed.data);
    if (!ok) return jsonError("پروژه پیدا نشد", 404);
    return NextResponse.json({ ok: true, project: getProjectById(Number(id)) });
  } catch (error) {
    const message = error instanceof Error && error.message.includes("UNIQUE")
      ? "این نشانی (slug) قبلاً استفاده شده است"
      : "ذخیره پروژه انجام نشد";
    return jsonError(message, 409);
  }
}

/** Logical delete: hides the project from the public site. */
export async function DELETE(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  if (!hideProject(Number(id))) return jsonError("پروژه پیدا نشد", 404);
  return NextResponse.json({ ok: true });
}
