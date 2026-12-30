import { NextResponse } from "next/server";
import { createOrder, getFileById, listOrders, cleanupOrphanUploads } from "@/lib/db";
import { jsonError, readJson, requireAdminApi } from "@/lib/api";
import { clientKey, cleanupRateLimits, rateLimit, sameOrigin } from "@/lib/rate-limit";
import { notifyAdmin } from "@/lib/notify";
import { firstIssue, orderSubmissionSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  return NextResponse.json({ ok: true, orders: listOrders() });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  cleanupRateLimits();
  if (!rateLimit(`order:${clientKey(request)}`, 8, 60 * 60 * 1000)) {
    return jsonError("تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.", 429);
  }

  const raw = await readJson(request);
  /* Honeypot: the hidden "website" field is never filled by real visitors. */
  if (raw && typeof raw === "object" && "website" in raw) {
    const trap = (raw as { website?: unknown }).website;
    if (typeof trap === "string" && trap.trim() !== "") {
      return jsonError("درخواست نامعتبر است", 400);
    }
  }
  const parsed = orderSubmissionSchema.safeParse(raw);
  if (!parsed.success) return jsonError(firstIssue(parsed.error), 422);

  const requestedFiles = parsed.data.fileIds ?? [];

  cleanupOrphanUploads();

  const fileIds: string[] = [];
  const missingFileIds: string[] = [];
  for (const id of requestedFiles) {
    const file = getFileById(id);
    if (file && file.orderId === null) fileIds.push(id);
    else missingFileIds.push(id);
  }

  /* Expired draft files are gone from the server. Stop before saving an order
   * with silent gaps and ask the customer to upload those files again. */
  if (missingFileIds.length > 0) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "بعضی فایل‌های پیوست دیگر روی سرور موجود نیستند (فایل‌های پیش‌نویس بعد از ۷ روز پاک می‌شوند). لطفاً آن‌ها را دوباره بارگذاری کنید و سپس سفارش را ثبت کنید.",
        missingFileIds,
      },
      { status: 422 },
    );
  }

  try {
    const order = createOrder(parsed.data.data, fileIds);
    notifyAdmin("سفارش جدید ثبت شد", `شناسه سفارش: ${order.id}`);
    return NextResponse.json(
      { ok: true, id: order.id, createdAt: order.createdAt, fileCount: fileIds.length },
      { status: 201 },
    );
  } catch (error) {
    console.error("order create failed", error);
    return jsonError("ثبت سفارش انجام نشد. لطفاً دوباره تلاش کنید.", 500);
  }
}
