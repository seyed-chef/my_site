import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/auth";
import { jsonError } from "@/lib/api";
import { sameOrigin } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("درخواست نامعتبر است", 403);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
