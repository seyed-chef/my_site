"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LockKeyhole } from "lucide-react";

export default function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "ورود انجام نشد");
      } else {
        router.replace("/admin");
        router.refresh();
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-[400px]">
      <div className="rounded-[16px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-6 sm:p-7">
        <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-ink-900 text-paper-50">
          <LockKeyhole size={20} strokeWidth={1.5} />
        </span>
        <h1 className="display display-md mt-5">ورود مدیر</h1>
        <p className="mt-2 text-[13px] leading-[1.9] text-muted">
          این بخش فقط برای مدیریت سفارش‌ها، محتوا و پروژه‌هاست.
        </p>

        {!configured ? (
          <p className="mt-5 rounded-[8px] border border-warn/35 bg-warn/5 px-3.5 py-3 text-[12.5px] leading-[1.9] text-warn">
            رمز مدیر تنظیم نشده است. مقدار ADMIN_PASSWORD را در فایل .env.local وارد کنید و سرور را
            دوباره اجرا کنید.
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="login-user" className="field-label">
              نام کاربری
            </label>
            <input
              id="login-user"
              className="input"
              dir="ltr"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="login-pass" className="field-label">
              رمز عبور
            </label>
            <input
              id="login-pass"
              type="password"
              className="input"
              dir="ltr"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {error ? (
          <p role="alert" className="mt-4 rounded-[8px] border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-[13px] text-danger">
            {error}
          </p>
        ) : null}

        <button type="submit" className="btn btn-dark mt-6 w-full" disabled={busy || !configured}>
          {busy ? "در حال ورود…" : "ورود به پنل"}
        </button>
      </div>
    </form>
  );
}
