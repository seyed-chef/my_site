"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { toEnDigits } from "@/lib/utils";

type Errors = Partial<Record<"name" | "phone" | "body", string>>;

/**
 * Short path for customers who do not want to fill the 12-step order form:
 * name, phone number and a short note. It lands in the admin "messages"
 * list and triggers the same admin alert as a full order.
 */
export default function QuickRequestForm() {
  const [form, setForm] = useState({ name: "", phone: "", body: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState("");

  function validate(): Errors {
    const e: Errors = {};
    if (form.name.trim().length < 2) e.name = "نام را وارد کنید";
    const phone = toEnDigits(form.phone).trim();
    if (!/^[0-9+\-()\s]{6,30}$/.test(phone)) e.phone = "شماره تماس معتبر وارد کنید";
    if (form.body.trim().length < 10) e.body = "کمی درباره پروژه بنویسید (حداقل ۱۰ کاراکتر)";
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
          email: "",
          phone: toEnDigits(form.phone).trim(),
          subject: "درخواست سریع",
          body: form.body.trim(),
          website: form.website,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setServerError(json.error || "ارسال درخواست انجام نشد");
      } else {
        setSent(true);
        setForm({ name: "", phone: "", body: "", website: "" });
      }
    } catch {
      setServerError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="panel flex flex-col items-start gap-3 p-5 sm:p-6" role="status">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-ink-950">
          <Check size={22} strokeWidth={2} />
        </span>
        <h3 className="display display-md">درخواست شما ثبت شد</h3>
        <p className="max-w-[480px] text-[13.5px] leading-[1.95] text-muted">
          به‌زودی با شماره‌ای که دادید تماس می‌گیرم. اگر ترجیح می‌دهید جزئیات بیشتری بفرستید،
          می‌توانید فرم کامل پایین صفحه را هم پر کنید.
        </p>
        <button
          type="button"
          className="btn btn-outline-light btn-sm"
          onClick={() => setSent(false)}
        >
          ثبت درخواست دیگر
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="panel p-5 sm:p-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="display display-md">درخواست سریع در کمتر از یک دقیقه</h2>
        <p className="text-[13px] leading-[1.9] text-muted">
          فقط اسم، شماره تماس و یک توضیح کوتاه. برای گفت‌وگوی اول همین کافی است.
        </p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="q-name" className="field-label">
            نام و نام خانوادگی <span className="text-danger">*</span>
          </label>
          <input
            id="q-name"
            className="input"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            autoComplete="name"
            maxLength={100}
          />
          {errors.name ? <p className="field-error">{errors.name}</p> : null}
        </div>
        <div>
          <label htmlFor="q-phone" className="field-label">
            شماره تماس <span className="text-danger">*</span>
          </label>
          <input
            id="q-phone"
            type="tel"
            dir="ltr"
            className="input text-start"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: toEnDigits(e.target.value) }))}
            autoComplete="tel"
            placeholder="09xxxxxxxxx"
            maxLength={30}
          />
          {errors.phone ? <p className="field-error">{errors.phone}</p> : null}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="q-body" className="field-label">
            درباره پروژه <span className="text-danger">*</span>
          </label>
          <textarea
            id="q-body"
            className="textarea !min-h-[92px]"
            value={form.body}
            onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
            placeholder="مثلاً: برای یک کلینیک پوست و مو سایت می‌خواهم با نوبت‌دهی آنلاین."
            maxLength={2000}
          />
          {errors.body ? <p className="field-error">{errors.body}</p> : null}
        </div>
      </div>

      {/* Honeypot field: hidden from people, bots fill it. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="q-website">وب‌سایت</label>
        <input
          id="q-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
        />
      </div>

      {serverError ? (
        <p role="alert" className="mt-4 rounded-[8px] border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-[13px] text-danger">
          {serverError}
        </p>
      ) : null}

      <div className="mt-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="field-hint !mt-0">شماره شما فقط برای همین درخواست استفاده می‌شود.</p>
        <button type="submit" className="btn btn-accent" disabled={sending}>
          {sending ? "در حال ارسال…" : "ارسال درخواست"}
          {!sending ? <Send size={16} strokeWidth={1.5} /> : null}
        </button>
      </div>
    </form>
  );
}
