import { NextResponse } from "next/server";
import { createOrder, getFileById, listOrders, cleanupOrphanUploads } from "@/lib/db";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { clientKey, rateLimit, sameOrigin } from "@/lib/rate-limit";
import { firstIssue, orderSubmissionSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  return NextResponse.json({ ok: true, orders: listOrders() });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  if (!rateLimit(`order:${clientKey(request)}`, 8, 60 * 60 * 1000)) {
    return jsonError("تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.", 429);
  }

  const raw = await readJson(request);
  const parsed = orderSubmissionSchema.safeParse(raw);
  if (!parsed.success) return jsonError(firstIssue(parsed.error), 422);

  cleanupOrphanUploads();

  const fileIds: string[] = [];
  for (const id of parsed.data.fileIds ?? []) {
    const file = getFileById(id);
    if (file && file.orderId === null) fileIds.push(id);
  }

  try {
    const order = createOrder(parsed.data.data, fileIds);
    return NextResponse.json(
      { ok: true, id: order.id, createdAt: order.createdAt },
      { status: 201 },
    );
  } catch (error) {
    console.error("order create failed", error);
    return jsonError("ثبت سفارش انجام نشد. لطفاً دوباره تلاش کنید.", 500);
  }
}
