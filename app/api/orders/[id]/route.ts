import { NextResponse } from "next/server";
import {
  deleteOrder,
  getOrder,
  listOrderFiles,
  listPromptVersions,
  updateOrder,
} from "@/lib/db";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { sameOrigin } from "@/lib/rate-limit";
import { firstIssue, orderUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await ctx.params;
  const order = getOrder(id);
  if (!order) return jsonError("سفارش پیدا نشد", 404);
  return NextResponse.json({
    ok: true,
    order,
    files: listOrderFiles(id),
    prompts: listPromptVersions(id),
  });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  const parsed = orderUpdateSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstIssue(parsed.error), 422);
  const ok = updateOrder(id, parsed.data);
  if (!ok) return jsonError("سفارش پیدا نشد", 404);
  return NextResponse.json({ ok: true, order: getOrder(id) });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  const ok = deleteOrder(id);
  if (!ok) return jsonError("سفارش پیدا نشد", 404);
  return NextResponse.json({ ok: true });
}
