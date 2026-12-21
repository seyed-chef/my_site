"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import ServiceIcon, { availableIconNames } from "@/components/site/ServiceIcon";
import type { Service } from "@/lib/types";

type FormState = {
  slug: string;
  title: string;
  icon: string;
  summary: string;
  problem: string;
  audience: string;
  deliverable: string;
  steps: string;
  active: boolean;
  sort: number;
};

function toForm(s: Service): FormState {
  return {
    slug: s.slug,
    title: s.title,
    icon: s.icon,
    summary: s.summary,
    problem: s.problem,
    audience: s.audience,
    deliverable: s.deliverable,
    steps: s.steps.join("\n"),
    active: s.active,
    sort: s.sort,
  };
}

export default function ServicesAdmin({ services }: { services: Service[] }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");

  function startNew() {
    setEditingId("new");
    setForm({
      slug: "",
      title: "",
      icon: "LayoutTemplate",
      summary: "",
      problem: "",
      audience: "",
      deliverable: "",
      steps: "",
      active: false,
      sort: (services[services.length - 1]?.sort ?? 0) + 1,
    });
    setError("");
    setOkMsg("");
  }

  function startEdit(s: Service) {
    setEditingId(s.id);
    setForm(toForm(s));
    setError("");
    setOkMsg("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setError("");
    setOkMsg("");
    const payload = {
      slug: form.slug.trim().toLowerCase(),
      title: form.title.trim(),
      icon: form.icon,
      summary: form.summary.trim(),
      problem: form.problem.trim(),
      audience: form.audience.trim(),
      deliverable: form.deliverable.trim(),
      steps: form.steps
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      active: form.active,
      sort: form.sort,
    };
    try {
      const res = await fetch(
        editingId === "new" || editingId === null
          ? "/api/admin/services"
          : `/api/admin/services/${editingId}`,
        {
          method: editingId === "new" || editingId === null ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "ذخیره انجام نشد");
      } else {
        setOkMsg(editingId === "new" ? "خدمت جدید ساخته شد" : "خدمت ذخیره شد");
        setForm(null);
        setEditingId(null);
        router.refresh();
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  async function remove(s: Service) {
    if (!window.confirm(`خدمت «${s.title}» برای همیشه حذف شود؟ این کار قابل بازگشت نیست.`)) return;
    setError("");
    setOkMsg("");
    const res = await fetch(`/api/admin/services/${s.id}`, { method: "DELETE" });
    if (res.ok) {
      setOkMsg("خدمت حذف شد");
      router.refresh();
    } else {
      setError("حذف انجام نشد");
    }
  }

  async function toggleActive(s: Service) {
    const payload = {
      slug: s.slug,
      title: s.title,
      icon: s.icon,
      summary: s.summary,
      problem: s.problem,
      audience: s.audience,
      deliverable: s.deliverable,
      steps: s.steps,
      active: !s.active,
      sort: s.sort,
    };
    setError("");
    const res = await fetch(`/api/admin/services/${s.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) router.refresh();
    else setError("تغییر وضعیت انجام نشد");
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="display display-md">مدیریت خدمات</h1>
          <p className="mt-1 max-w-[620px] text-[13px] leading-[1.9] text-muted">
            فقط خدماتی که «فعال» هستند در سایت نمایش داده می‌شوند. پیش‌نویس خدمات تأییدنشده را
            فعال نکنید.
          </p>
        </div>
        <button type="button" className="btn btn-accent btn-sm" onClick={startNew}>
          <Plus size={16} strokeWidth={1.5} />
          افزودن خدمت
        </button>
      </div>

      {error ? (
        <p role="alert" className="rounded-[8px] border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-[13px] text-danger">
          {error}
        </p>
      ) : null}
      {okMsg ? (
        <p className="flex items-center gap-1.5 rounded-[8px] border border-ok/30 bg-ok/5 px-3.5 py-2.5 text-[13px] text-ok">
          <Check size={15} strokeWidth={2} />
          {okMsg}
        </p>
      ) : null}

      {form ? (
        <form onSubmit={save} className="rounded-[14px] border border-accent/30 bg-paper-50 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold">
              {editingId === "new" ? "خدمت جدید" : `ویرایش خدمت: ${form.title}`}
            </h2>
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-muted hover:bg-paper-200 hover:text-body"
              onClick={() => {
                setForm(null);
                setEditingId(null);
              }}
              aria-label="بستن فرم"
            >
              <X size={17} strokeWidth={1.5} />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sv-title" className="field-label">
                عنوان خدمت <span className="text-danger">*</span>
              </label>
              <input
                id="sv-title"
                className="input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                maxLength={150}
                required
              />
            </div>
            <div>
              <label htmlFor="sv-slug" className="field-label">
                نشانی (slug) {editingId === "new" ? "" : "— غیرقابل تغییر"}
              </label>
              <input
                id="sv-slug"
                className="input"
                dir="ltr"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="custom-website"
                disabled={editingId !== "new"}
                maxLength={80}
              />
            </div>
            <div>
              <label htmlFor="sv-icon" className="field-label">
                آیکون
              </label>
              <select
                id="sv-icon"
                className="select"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
              >
                {availableIconNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sv-sort" className="field-label">
                ترتیب نمایش
              </label>
              <input
                id="sv-sort"
                type="number"
                min={0}
                max={999}
                className="input"
                dir="ltr"
                value={form.sort}
                onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sv-summary" className="field-label">
                خلاصه خدمت
              </label>
              <textarea
                id="sv-summary"
                className="textarea !min-h-[70px]"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                maxLength={600}
              />
            </div>
            <div>
              <label htmlFor="sv-problem" className="field-label">
                چه مسئله‌ای را حل می‌کند؟
              </label>
              <textarea
                id="sv-problem"
                className="textarea !min-h-[80px]"
                value={form.problem}
                onChange={(e) => setForm({ ...form, problem: e.target.value })}
                maxLength={1000}
              />
            </div>
            <div>
              <label htmlFor="sv-audience" className="field-label">
                مناسب چه کسی است؟
              </label>
              <textarea
                id="sv-audience"
                className="textarea !min-h-[80px]"
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
                maxLength={600}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sv-deliverable" className="field-label">
                خروجی نهایی
              </label>
              <textarea
                id="sv-deliverable"
                className="textarea !min-h-[70px]"
                value={form.deliverable}
                onChange={(e) => setForm({ ...form, deliverable: e.target.value })}
                maxLength={1000}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sv-steps" className="field-label">
                مراحل کار (هر خط یک مرحله)
              </label>
              <textarea
                id="sv-steps"
                className="textarea !min-h-[90px]"
                value={form.steps}
                onChange={(e) => setForm({ ...form, steps: e.target.value })}
              />
            </div>
            <label className="flex items-center gap-2 text-[13.5px]">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              نمایش در سایت (فعال)
            </label>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button type="submit" className="btn btn-accent btn-sm" disabled={busy}>
              <Save size={15} strokeWidth={1.5} />
              {busy ? "در حال ذخیره…" : "ذخیره خدمت"}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setForm(null);
                setEditingId(null);
              }}
            >
              انصراف
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        {services.map((s) => (
          <article
            key={s.id}
            className="flex flex-col rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[9px] border border-[rgba(20,26,33,0.12)] bg-white text-accent">
                <ServiceIcon name={s.icon} size={19} />
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`tag !text-[11.5px] ${s.active ? "!border-ok/35 !text-ok" : ""}`}
                >
                  {s.active ? "فعال" : "پیش‌نویس"}
                </span>
                <span className="mono-index text-muted">#{s.sort}</span>
              </div>
            </div>
            <h3 className="mt-3 text-[16px] font-semibold">{s.title}</h3>
            <p className="mt-1.5 flex-1 text-[13px] leading-[1.9] text-muted">{s.summary}</p>
            <p className="mono-index mt-3 text-[10.5px] text-muted" dir="ltr">
              #{s.slug}
            </p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => startEdit(s)}
              >
                <Pencil size={14} strokeWidth={1.5} />
                ویرایش
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => toggleActive(s)}
              >
                {s.active ? "غیرفعال کردن" : "فعال کردن"}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm ms-auto"
                onClick={() => remove(s)}
                aria-label={`حذف ${s.title}`}
              >
                <Trash2 size={14} strokeWidth={1.5} />
                حذف
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
