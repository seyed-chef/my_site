import { NextResponse } from "next/server";
import { deleteMessage, setMessageRead } from "@/lib/db";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { sameOrigin } from "@/lib/rate-limit";
import { z } from "zod";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  const parsed = z.object({ read: z.boolean() }).safeParse(await readJson(request));
  if (!parsed.success) return jsonError("داده ورودی نامعتبر است", 422);
  const ok = setMessageRead(Number(id), parsed.data.read);
  if (!ok) return jsonError("پیام پیدا نشد", 404);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  if (!deleteMessage(Number(id))) return jsonError("پیام پیدا نشد", 404);
  return NextResponse.json({ ok: true });
}
