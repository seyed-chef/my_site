"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import ServiceIcon, { availableIconNames } from "@/components/site/ServiceIcon";
import { skillArtOptions, skillCategories, skillFingers, skillHands, skillLevels } from "@/lib/seed";
import type { Skill } from "@/lib/types";

type Props = {
  skills: Skill[];
  projects: { slug: string; title: string }[];
};

type FormState = {
  name: string;
  nameEn: string;
  category: string;
  level: Skill["level"];
  description: string;
  usage: string;
  icon: string;
  relatedProjects: string[];
  toolsText: string;
  hand: Skill["hand"];
  finger: number;
  art: string;
  needsConfirmation: boolean;
  active: boolean;
  sort: number;
};

const emptyForm: FormState = {
  name: "",
  nameEn: "",
  category: "frontend",
  level: "familiar",
  description: "",
  usage: "",
  icon: "Code2",
  relatedProjects: [],
  toolsText: "",
  hand: "",
  finger: 0,
  art: "auto",
  needsConfirmation: false,
  active: true,
  sort: 0,
};

function toPayload(form: FormState) {
  return {
    name: form.name,
    nameEn: form.nameEn,
    category: form.category,
    level: form.level,
    description: form.description,
    usage: form.usage,
    icon: form.icon,
    relatedProjects: form.relatedProjects,
    relatedProject: form.relatedProjects[0] ?? "",
    tools: form.toolsText
      .split(/[،,]/)
      .map((tool) => tool.trim())
      .filter(Boolean),
    hand: form.hand,
    finger: form.finger,
    art: form.art,
    needsConfirmation: form.needsConfirmation,
    active: form.active,
    sort: form.sort,
  };
}

export default function SkillsAdmin({ skills, projects }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");

  function startNew() {
    setEditingId(null);
    setForm({ ...emptyForm, sort: (skills[skills.length - 1]?.sort ?? 0) + 1 });
    setError("");
    setOkMsg("");
  }

  function startEdit(s: Skill) {
    setEditingId(s.id);
    setForm({
      name: s.name,
      nameEn: s.nameEn,
      category: s.category,
      level: s.level,
      description: s.description,
      usage: s.usage,
      icon: s.icon,
      relatedProjects: s.relatedProjects.length
        ? s.relatedProjects
        : s.relatedProject
          ? [s.relatedProject]
          : [],
      toolsText: s.tools.join("، "),
      hand: s.hand,
      finger: s.finger,
      art: s.art,
      needsConfirmation: s.needsConfirmation,
      active: s.active,
      sort: s.sort,
    });
    setError("");
    setOkMsg("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setError("");
    setOkMsg("");
    try {
      const res = await fetch(
        editingId ? `/api/admin/skills/${editingId}` : "/api/admin/skills",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toPayload(form)),
        },
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "ذخیره انجام نشد");
      } else {
        setOkMsg(editingId ? "مهارت به‌روزرسانی شد" : "مهارت جدید اضافه شد");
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

  async function remove(s: Skill) {
    if (!window.confirm(`مهارت «${s.name}» حذف شود؟`)) return;
    setError("");
    const res = await fetch(`/api/admin/skills/${s.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else setError("حذف انجام نشد");
  }

  async function toggleActive(s: Skill) {
    const res = await fetch(`/api/admin/skills/${s.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...s,
        active: !s.active,
      }),
    });
    if (res.ok) router.refresh();
    else setError("تغییر وضعیت انجام نشد");
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="display display-md">مدیریت مهارت‌ها</h1>
          <p className="mt-1 max-w-[620px] text-[13px] leading-[1.9] text-muted">
            سطح هر مهارت را صادقانه نگه دارید. موارد «نیازمند تأیید» با هشدار در سایت نمایش داده
            می‌شوند و می‌توانید پس از بررسی، آن‌ها را تأیید یا غیرفعال کنید.
          </p>
        </div>
        <button type="button" className="btn btn-accent btn-sm" onClick={startNew}>
          <Plus size={16} strokeWidth={1.5} />
          افزودن مهارت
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
        <form
          onSubmit={save}
          className="rounded-[14px] border border-accent/30 bg-paper-50 p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold">
              {editingId ? `ویرایش مهارت: ${form.name}` : "مهارت جدید"}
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
            <div>
              <label htmlFor="s-name" className="field-label">
                نام (فارسی) <span className="text-danger">*</span>
              </label>
              <input
                id="s-name"
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                maxLength={100}
                required
              />
            </div>
            <div>
              <label htmlFor="s-name-en" className="field-label">
                نام انگلیسی
              </label>
              <input
                id="s-name-en"
                className="input"
                dir="ltr"
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                maxLength={100}
              />
            </div>
            <div>
              <label htmlFor="s-icon" className="field-label">
                آیکون
              </label>
              <select
                id="s-icon"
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
              <label htmlFor="s-cat" className="field-label">
                دسته‌بندی
              </label>
              <select
                id="s-cat"
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {skillCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="s-level" className="field-label">
                سطح تجربه
              </label>
              <select
                id="s-level"
                className="select"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value as Skill["level"] })}
              >
                {skillLevels.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="s-hand" className="field-label">
                دست (برای نمایش روی دست‌ها)
              </label>
              <select
                id="s-hand"
                className="select"
                value={form.hand}
                onChange={(e) =>
                  setForm({ ...form, hand: e.target.value as Skill["hand"] })
                }
              >
                <option value="">بدون دست</option>
                {skillHands.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.label} — {h.labelEn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="s-finger" className="field-label">
                جایگاه انگشت
              </label>
              <select
                id="s-finger"
                className="select"
                value={form.finger}
                onChange={(e) => setForm({ ...form, finger: Number(e.target.value) })}
              >
                <option value={0}>بدون انگشت</option>
                {skillFingers.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label} ({f.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="s-art" className="field-label">
                افکت هنری نوک انگشت
              </label>
              <select
                id="s-art"
                className="select"
                value={form.art}
                onChange={(e) => setForm({ ...form, art: e.target.value })}
              >
                {skillArtOptions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="s-tools" className="field-label">
                ابزارها و تکنولوژی‌ها (با ویرگول جدا کنید)
              </label>
              <input
                id="s-tools"
                className="input"
                value={form.toolsText}
                onChange={(e) => setForm({ ...form, toolsText: e.target.value })}
                placeholder="React، TypeScript"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <span className="field-label">پروژه‌های مرتبط</span>
              <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2 rounded-[8px] border border-[rgba(20,26,33,0.14)] bg-white/70 px-3.5 py-3">
                {projects.map((p) => (
                  <label key={p.slug} className="flex items-center gap-2 text-[13px]">
                    <input
                      type="checkbox"
                      checked={form.relatedProjects.includes(p.slug)}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          relatedProjects: e.target.checked
                            ? [...form.relatedProjects, p.slug].slice(0, 6)
                            : form.relatedProjects.filter((slug) => slug !== p.slug),
                        })
                      }
                      className="h-4 w-4 accent-[var(--color-accent)]"
                    />
                    {p.title}
                  </label>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="s-desc" className="field-label">
                توضیح کوتاه
              </label>
              <textarea
                id="s-desc"
                className="textarea !min-h-[80px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                maxLength={600}
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="s-usage" className="field-label">
                کاربرد واقعی (در این سایت یا پروژه‌ها)
              </label>
              <textarea
                id="s-usage"
                className="textarea !min-h-[70px]"
                value={form.usage}
                onChange={(e) => setForm({ ...form, usage: e.target.value })}
                maxLength={600}
              />
            </div>
            <div>
              <label htmlFor="s-sort" className="field-label">
                ترتیب نمایش
              </label>
              <input
                id="s-sort"
                type="number"
                min={0}
                max={999}
                className="input"
                dir="ltr"
                value={form.sort}
                onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })}
              />
            </div>
            <div className="flex items-end gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 pb-3 text-[13.5px]">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                نمایش در سایت
              </label>
              <label className="flex items-center gap-2 pb-3 text-[13.5px]">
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
              {busy ? "در حال ذخیره…" : "ذخیره مهارت"}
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

      <div className="overflow-hidden rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] border-collapse text-start text-[13px]">
            <thead>
              <tr className="border-b border-[rgba(20,26,33,0.1)] text-[11.5px] text-muted">
                <th className="px-4 py-3 text-start font-medium">مهارت</th>
                <th className="px-4 py-3 text-start font-medium">دسته</th>
                <th className="px-4 py-3 text-start font-medium">سطح</th>
                <th className="px-4 py-3 text-start font-medium">جایگاه روی دست</th>
                <th className="px-4 py-3 text-start font-medium">پروژه مرتبط</th>
                <th className="px-4 py-3 text-start font-medium">وضعیت</th>
                <th className="px-4 py-3 text-start font-medium">ترتیب</th>
                <th className="px-4 py-3 text-start font-medium" />
              </tr>
            </thead>
            <tbody>
              {skills.map((s) => (
                <tr key={s.id} className="border-b border-[rgba(20,26,33,0.06)] last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-[7px] border border-[rgba(20,26,33,0.1)] bg-white text-body">
                        <ServiceIcon name={s.icon} size={16} />
                      </span>
                      <div>
                        <p className="font-medium">{s.name}</p>
                        <p className="mono-index text-[10.5px] text-muted" dir="ltr">
                          {s.nameEn}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {skillCategories.find((c) => c.id === s.category)?.label ?? s.category}
                  </td>
                  <td className="px-4 py-3">
                    <span className="tag !text-[11.5px]">
                      {skillLevels.find((l) => l.id === s.level)?.label ?? s.level}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {s.hand
                      ? `${skillHands.find((h) => h.id === s.hand)?.label ?? s.hand}${
                          s.finger
                            ? " · " + (skillFingers.find((f) => f.id === s.finger)?.label ?? s.finger)
                            : " · بدون انگشت"
                        }`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted" dir="ltr">
                    {s.relatedProjects.length ? s.relatedProjects.join(", ") : s.relatedProject || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(s)}
                      className={`tag !text-[11.5px] ${
                        s.active ? "!border-ok/35 !text-ok" : ""
                      }`}
                      title="تغییر وضعیت نمایش"
                    >
                      {s.active ? "فعال" : "غیرفعال"}
                    </button>
                    {s.needsConfirmation ? (
                      <span className="tag !ms-1 !text-[11px] !border-warn/35 !text-warn">
                        نیازمند تأیید
                      </span>
                    ) : null}
                  </td>
                  <td className="num px-4 py-3 text-muted">{s.sort}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(s)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[rgba(20,26,33,0.14)] px-2.5 text-[12px] hover:border-accent hover:text-accent"
                      >
                        <Pencil size={13} strokeWidth={1.5} />
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(s)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[rgba(20,26,33,0.14)] text-muted hover:border-danger hover:text-danger"
                        aria-label={`حذف ${s.name}`}
                      >
                        <Trash2 size={13} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
