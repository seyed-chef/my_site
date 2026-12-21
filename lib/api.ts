import { NextResponse } from "next/server";
import { isAdminRequest } from "./auth";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export function jsonOk<T extends Record<string, unknown>>(payload: T, status = 200) {
  return NextResponse.json({ ok: true, ...payload }, { status });
}

export async function requireAdminApi(): Promise<NextResponse | null> {
  if (await isAdminRequest()) return null;
  return jsonError("دسترسی غیرمجاز است", 401);
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
