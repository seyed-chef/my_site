import { NextResponse } from "next/server";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cleanupOrphanUploads, createUploadFile, UPLOAD_DIR } from "@/lib/db";
import { jsonError } from "@/lib/api";
import { clientKey, rateLimit, sameOrigin } from "@/lib/rate-limit";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_FILES_PER_REQUEST = 5;

const ALLOWED: Record<string, string[]> = {
  "application/pdf": ["pdf"],
  "image/png": ["png"],
  "image/jpeg": ["jpg", "jpeg"],
  "image/webp": ["webp"],
  "image/gif": ["gif"],
  "application/zip": ["zip"],
  "application/x-zip-compressed": ["zip"],
  "application/msword": ["doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
  "application/vnd.ms-excel": ["xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["xlsx"],
  "application/vnd.ms-powerpoint": ["ppt"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ["pptx"],
  "text/plain": ["txt"],
  "text/markdown": ["md"],
  "text/csv": ["csv"],
};

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  if (!rateLimit(`upload:${clientKey(request)}`, 20, 60 * 60 * 1000)) {
    return jsonError("تعداد آپلودها زیاد است. کمی بعد دوباره تلاش کنید.", 429);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("ارسال فایل نامعتبر است", 400);
  }

  const entries = form.getAll("files").filter((v): v is File => v instanceof File);
  if (!entries.length) return jsonError("فایلی انتخاب نشده است", 400);
  if (entries.length > MAX_FILES_PER_REQUEST) {
    return jsonError("حداکثر ۵ فایل در هر بار مجاز است", 400);
  }

  cleanupOrphanUploads();
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  const saved = [];
  for (const file of entries) {
    const originalName = (file.name || "file").slice(0, 180);
    const ext = (originalName.split(".").pop() || "").toLowerCase();
    const allowedExts = ALLOWED[file.type];
    if (!allowedExts || !allowedExts.includes(ext)) {
      return jsonError(`نوع فایل «${originalName}» مجاز نیست`, 415);
    }
    if (file.size <= 0) return jsonError(`فایل «${originalName}» خالی است`, 400);
    if (file.size > MAX_FILE_BYTES) {
      return jsonError(`حجم فایل «${originalName}» بیشتر از ۸ مگابایت است`, 413);
    }

    const id = crypto.randomUUID();
    const storedName = `${id}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(UPLOAD_DIR, storedName), buffer);
    const record = createUploadFile({
      id,
      originalName,
      storedName,
      mime: file.type,
      size: file.size,
    });
    saved.push({ id: record.id, name: record.originalName, size: record.size, mime: record.mime });
  }

  return NextResponse.json({ ok: true, files: saved }, { status: 201 });
}
