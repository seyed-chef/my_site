import { NextResponse } from "next/server";
import { getFileById, getFileData } from "@/lib/db";
import { jsonError, requireAdminApi } from "@/lib/api";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await ctx.params;
  const file = getFileById(id);
  if (!file) return jsonError("فایل پیدا نشد", 404);
  const data = getFileData(id);
  if (!data) return jsonError("فایل روی سرور موجود نیست", 404);
  const encodedName = encodeURIComponent(file.originalName);
  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(data.length),
      "Content-Disposition": `attachment; filename="file"; filename*=UTF-8''${encodedName}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
