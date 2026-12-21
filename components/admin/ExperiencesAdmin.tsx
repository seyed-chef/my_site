"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import type { Experience } from "@/lib/types";

type Props = {
  experiences: Experience[];
  projects: { slug: string; title: string }[];
};

type FormState = {
  title: string;
  field: string;
  period: string;
  type: string;
  description: string;
  role: string;
  problem: string;
  techText: string;
  relatedProject: string;
  needsConfirmation: boolean;
  sort: number;
};

const emptyForm: FormState = {
  title: "",
  field: "",
  period: "",
  type: "پروژه شخصی",
  description: "",
  role: "",
  problem: "",
  techText: "",
  relatedProject: "",
  needsConfirmation: false,
  sort: 0,
};

function toForm(e: Experience): FormState {
  return {
    title: e.title,
    field: e.field,
    period: e.period,
    type: e.type,
    description: e.description,
    role: e.role,
    problem: e.problem,
    techText: e.tech.join("، "),
    relatedProject: e.relatedProject,
    needsConfirmation: e.needsConfirmation,
    sort: e.sort,
  };
}

export default function ExperiencesAdmin({ experiences, projects }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");

  function startNew() {
    setEditingId(null);
    setForm({ ...emptyForm, sort: (experiences[experiences.length - 1]?.sort ?? 0) + 1 });
    setError("");
    setOkMsg("");
  }

  function startEdit(e: Experience) {
    setEditingId(e.id);
    setForm(toForm(e));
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
      title: form.title.trim(),
      field: form.field.trim(),
      period: form.period.trim(),
      type: form.type.trim(),
      description: form.description.trim(),
      role: form.role.trim(),
      problem: form.problem.trim(),
      tech: form.techText
        .split(/[،,]/)
        .map((t) => t.trim())
        .filter(Boolean),
      relatedProject: form.relatedProject,
      needsConfirmation: form.needsConfirmation,
      sort: form.sort,
    };
    try {
      const res = await fetch(
        editingId ? `/api/admin/experiences/${editingId}` : "/api/admin/experiences",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "ذخیره انجام نشد");
      } else {
        setOkMsg(editingId ? "تجربه به‌روزرسانی شد" : "تجربه جدید اضافه شد");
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

  async function remove(exp: Experience) {
    if (!window.confirm(`تجربه «${exp.title}» حذف شود؟`)) return;
    setError("");
    setOkMsg("");
    const res = await fetch(`/api/admin/experiences/${exp.id}`, { method: "DELETE" });
    if (res.ok) {
      setOkMsg("تجربه حذف شد");
      router.refresh();
    } else {
      setError("حذف انجام نشد");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="display display-md">مدیریت تجربه‌ها</h1>
          <p className="mt-1 max-w-[620px] text-[13px] leading-[1.9] text-muted">
            تجربه‌های پروژه‌محور که در صفحه «درباره من» نمایش داده می‌شوند. هر تجربه را می‌توانید
            اضافه، ویرایش یا حذف کنید.
          </p>
        </div>
        <button type="button" className="btn btn-accent btn-sm" onClick={startNew}>
          <Plus size={16} strokeWidth={1.5} />
          افزودن تجربه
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
              {editingId ? `ویرایش تجربه: ${form.title}` : "تجربه جدید"}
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

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="e-title" className="field-label">
                عنوان <span className="text-danger">*</span>
              </label>
              <input
                id="e-title"
                className="input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                maxLength={200}
                required
              />
            </div>
            <div>
              <label htmlFor="e-type" className="field-label">
                نوع
              </label>
              <input
                id="e-type"
                className="input"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                placeholder="پروژه شخصی"
                maxLength={60}
              />
            </div>
            <div>
              <label htmlFor="e-field" className="field-label">
                حوزه
              </label>
              <input
                id="e-field"
                className="input"
                value={form.field}
                onChange={(e) => setForm({ ...form, field: e.target.value })}
                placeholder="توسعه وب · فول‌استک"
                maxLength={150}
              />
            </div>
            <div>
              <label htmlFor="e-period" className="field-label">
                بازه زمانی
              </label>
              <input
                id="e-period"
                className="input"
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                placeholder="۱۴۰۵"
                maxLength={60}
              />
            </div>
            <div>
              <label htmlFor="e-project" className="field-label">
                پروژه مرتبط
              </label>
              <select
                id="e-project"
                className="select"
                value={form.relatedProject}
                onChange={(e) => setForm({ ...form, relatedProject: e.target.value })}
              >
                <option value="">بدون پروژه مرتبط</option>
                {projects.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="e-desc" className="field-label">
                توضیح
              </label>
              <textarea
                id="e-desc"
                className="textarea !min-h-[90px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                maxLength={3000}
              />
            </div>
            <div>
              <label htmlFor="e-role" className="field-label">
                نقش من
              </label>
              <textarea
                id="e-role"
                className="textarea !min-h-[80px]"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                maxLength={600}
              />
            </div>
            <div>
              <label htmlFor="e-problem" className="field-label">
                مسئله‌ای که حل شد
              </label>
              <textarea
                id="e-problem"
                className="textarea !min-h-[80px]"
                value={form.problem}
                onChange={(e) => setForm({ ...form, problem: e.target.value })}
                maxLength={1500}
              />
            </div>
            <div>
              <label htmlFor="e-tech" className="field-label">
                تکنولوژی‌ها (با ویرگول جدا کنید)
              </label>
              <input
                id="e-tech"
                className="input"
                value={form.techText}
                onChange={(e) => setForm({ ...form, techText: e.target.value })}
                placeholder="Next.js، React"
              />
              <label htmlFor="e-sort" className="field-label mt-3">
                ترتیب نمایش
              </label>
              <input
                id="e-sort"
                type="number"
                min={0}
                max={999}
                className="input"
                dir="ltr"
                value={form.sort}
                onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })}
              />
              <label className="mt-3 flex items-center gap-2 text-[13.5px]">
                <input
                  type="checkbox"
                  checked={form.needsConfirmation}
                  onChange={(e) => setForm({ ...form, needsConfirmation: e.target.checked })}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                نیازمند تأیید
              </label>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button type="submit" className="btn btn-accent btn-sm" disabled={busy}>
              <Save size={15} strokeWidth={1.5} />
              {busy ? "در حال ذخیره…" : "ذخیره تجربه"}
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

      {experiences.length ? (
        <div className="grid gap-3">
          {experiences.map((exp) => (
            <article
              key={exp.id}
              className="flex flex-col gap-3 rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[15.5px] font-semibold">{exp.title}</h3>
                  {exp.type ? <span className="tag !text-[11.5px]">{exp.type}</span> : null}
                  {exp.needsConfirmation ? (
                    <span className="tag !border-warn/35 !text-[11px] !text-warn">نیازمند تأیید</span>
                  ) : null}
                </div>
                <p className="mt-1 text-[12.5px] text-muted">
                  {[exp.field, exp.period].filter(Boolean).join(" · ") || "—"}
                </p>
                <p className="mt-2 line-clamp-2 text-[13px] leading-[1.9] text-muted">
                  {exp.description}
                </p>
                <p className="mono-index mt-2 text-[10.5px] text-muted" dir="ltr">
                  {exp.tech.join(" · ") || "—"} · #{exp.sort}
                </p>
              </div>
              <div className="flex flex-none items-center gap-2">
                <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => startEdit(exp)}>
                  <Pencil size={14} strokeWidth={1.5} />
                  ویرایش
                </button>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[rgba(20,26,33,0.14)] text-muted hover:border-danger hover:text-danger"
                  onClick={() => remove(exp)}
                  aria-label={`حذف ${exp.title}`}
                >
                  <Trash2 size={15} strokeWidth={1.5} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[14px] border border-dashed border-[rgba(20,26,33,0.2)] bg-paper-50 px-6 py-12 text-center text-[13px] text-muted">
          هنوز تجربه‌ای ثبت نشده است.
        </div>
      )}
    </div>
  );
}
