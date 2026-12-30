"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";

type Errors = Partial<Record<"name" | "email" | "body", string>>;

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", body: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState("");

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate(): Errors {
    const e: Errors = {};
    if (form.name.trim().length < 2) e.name = "نام را وارد کنید";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      e.email = "ایمیل معتبر وارد کنید";
    }
    if (form.body.trim().length < 10) e.body = "متن پیام حداقل ۱۰ کاراکتر باشد";
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSending(true);
    setServerError("");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          body: form.body.trim(),
          website: form.website,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setServerError(json.error || "ارسال پیام انجام نشد");
      } else {
        setSent(true);
        setForm({ name: "", email: "", subject: "", body: "", website: "" });
      }
    } catch {
      setServerError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="panel flex flex-col items-start gap-4 p-6 sm:p-8" role="status">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-ink-950">
          <Check size={22} strokeWidth={2} />
        </span>
        <div>
          <h3 className="display display-md">پیام شما دریافت شد</h3>
          <p className="mt-2 max-w-[440px] text-[14px] leading-[1.95] text-muted">
            پیام در پنل مدیریت ثبت شد و در اولین فرصت بررسی می‌شود. برای پیگیری سریع‌تر می‌توانید
            از سفارش‌ساز پروژه هم استفاده کنید.
          </p>
        </div>
        <button type="button" className="btn btn-outline-light btn-sm" onClick={() => setSent(false)}>
          ارسال پیام دیگر
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="panel p-5 sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="m-name" className="field-label">
            نام و نام خانوادگی <span className="text-danger">*</span>
          </label>
          <input
            id="m-name"
            className="input"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            autoComplete="name"
            maxLength={100}
          />
          {errors.name ? <p className="field-error">{errors.name}</p> : null}
        </div>
        <div>
          <label htmlFor="m-email" className="field-label">
            ایمیل <span className="text-danger">*</span>
          </label>
          <input
            id="m-email"
            type="email"
            dir="ltr"
            className="input text-start"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            autoComplete="email"
            maxLength={200}
          />
          {errors.email ? <p className="field-error">{errors.email}</p> : null}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="m-subject" className="field-label">
            موضوع
          </label>
          <input
            id="m-subject"
            className="input"
            value={form.subject}
            onChange={(e) => set("subject", e.target.value)}
            placeholder="مثلاً درخواست طراحی وب‌سایت شرکتی"
            maxLength={200}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="m-body" className="field-label">
            متن پیام <span className="text-danger">*</span>
          </label>
          <textarea
            id="m-body"
            className="textarea"
            value={form.body}
            onChange={(e) => set("body", e.target.value)}
            placeholder="کوتاه توضیح دهید چه پروژه‌ای در ذهن دارید و چه زمانی می‌خواهید شروع شود."
            maxLength={4000}
          />
          {errors.body ? <p className="field-error">{errors.body}</p> : null}
        </div>
      </div>

      {/* Honeypot field: hidden from people, bots fill it. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="m-website">وب‌سایت</label>
        <input
          id="m-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => set("website", e.target.value)}
        />
      </div>

      {serverError ? (
        <p role="alert" className="mt-4 rounded-[8px] border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-[13px] text-danger">
          {serverError}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="field-hint !mt-0">اطلاعات شما فقط برای پاسخ‌گویی استفاده می‌شود.</p>
        <button type="submit" className="btn btn-accent" disabled={sending}>
          {sending ? "در حال ارسال…" : "ارسال پیام"}
          {!sending ? <Send size={16} strokeWidth={1.5} /> : null}
        </button>
      </div>
    </form>
  );
}
