import { NextResponse } from "next/server";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  cleanupOrphanUploads,
  createUploadFiles,
  UPLOAD_DIR,
} from "@/lib/db";
import { jsonError } from "@/lib/api";
import { clientKey, cleanupRateLimits, rateLimit, sameOrigin } from "@/lib/rate-limit";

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

/* Real file content must match the extension. The browser-declared MIME type
 * alone is easy to fake, so every accepted file type is checked by its
 * signature (magic bytes) before anything is written to disk. */
function matchesSignature(buf: Buffer, ext: string): boolean {
  const starts = (...bytes: number[]) => bytes.every((b, i) => buf[i] === b);
  const ascii = (start: number, text: string) =>
    buf.subarray(start, start + text.length).toString("latin1") === text;

  switch (ext) {
    case "pdf":
      return ascii(0, "%PDF-");
    case "png":
      return starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case "jpg":
    case "jpeg":
      return starts(0xff, 0xd8, 0xff);
    case "gif":
      return ascii(0, "GIF87a") || ascii(0, "GIF89a");
    case "webp":
      return ascii(0, "RIFF") && ascii(8, "WEBP");
    case "zip":
    case "docx":
    case "xlsx":
    case "pptx":
      return starts(0x50, 0x4b, 0x03, 0x04) || starts(0x50, 0x4b, 0x05, 0x06);
    case "doc":
    case "xls":
    case "ppt":
      return starts(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1);
    case "txt":
    case "md":
    case "csv": {
      // Plain text: no NUL bytes and small enough control-character count.
      const sample = buf.subarray(0, 4096);
      let control = 0;
      for (const byte of sample) {
        if (byte === 0) return false;
        if (byte < 9 || (byte > 13 && byte < 32)) control += 1;
      }
      return control / Math.max(sample.length, 1) < 0.02;
    }
    default:
      return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  cleanupRateLimits();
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

  /* First pass: validate every file and read its content. Nothing is stored
   * until all files in the request pass, so one bad file leaves no orphans. */
  const prepared: {
    id: string;
    originalName: string;
    storedName: string;
    mime: string;
    size: number;
    buffer: Buffer;
  }[] = [];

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

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesSignature(buffer, ext)) {
      return jsonError(
        `محتوای فایل «${originalName}» با پسوند آن نمی‌خواند. فایل سالم را دوباره انتخاب کنید.`,
        415,
      );
    }

    const id = crypto.randomUUID();
    prepared.push({
      id,
      originalName,
      storedName: `${id}.${ext}`,
      mime: file.type,
      size: file.size,
      buffer,
    });
  }

  cleanupOrphanUploads();
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  const written: string[] = [];
  try {
    for (const item of prepared) {
      const target = path.join(UPLOAD_DIR, item.storedName);
      fs.writeFileSync(target, item.buffer);
      written.push(target);
    }
    const records = createUploadFiles(
      prepared.map(({ id, originalName, storedName, mime, size }) => ({
        id,
        originalName,
        storedName,
        mime,
        size,
      })),
    );
    return NextResponse.json(
      {
        ok: true,
        files: records.map((r) => ({
          id: r.id,
          name: r.originalName,
          size: r.size,
          mime: r.mime,
        })),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("upload failed", error);
    for (const p of written) {
      try {
        if (fs.existsSync(p)) fs.unlinkSync(p);
      } catch {
        /* ignore */
      }
    }
    return jsonError("ذخیره فایل انجام نشد. لطفاً دوباره تلاش کنید.", 500);
  }
}
