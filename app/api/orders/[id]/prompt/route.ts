import { NextResponse } from "next/server";
import {
  createPromptVersion,
  getOrder,
  getPromptVersion,
  getSettings,
  listPromptVersions,
  updatePromptVersion,
} from "@/lib/db";
import { generateMasterPrompt } from "@/lib/prompt";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { sameOrigin } from "@/lib/rate-limit";
import { z } from "zod";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await ctx.params;
  const order = getOrder(id);
  if (!order) return jsonError("سفارش پیدا نشد", 404);
  return NextResponse.json({ ok: true, prompts: listPromptVersions(id) });
}

export async function POST(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  const order = getOrder(id);
  if (!order) return jsonError("سفارش پیدا نشد", 404);
  const content = generateMasterPrompt(order, getSettings());
  const prompt = createPromptVersion(id, content);
  return NextResponse.json({ ok: true, prompt, prompts: listPromptVersions(id) }, { status: 201 });
}

const patchSchema = z.object({
  promptId: z.number().int().positive(),
  content: z.string().min(1).max(60000),
});

export async function PATCH(request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const { id } = await ctx.params;
  const parsed = patchSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("داده ورودی نامعتبر است", 422);
  const prompt = getPromptVersion(parsed.data.promptId);
  if (!prompt || prompt.orderId !== id) return jsonError("نسخه بریف پیدا نشد", 404);
  updatePromptVersion(prompt.id, parsed.data.content);
  return NextResponse.json({ ok: true, prompts: listPromptVersions(id) });
}
