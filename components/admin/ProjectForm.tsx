"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check, Plus, Save, Trash2 } from "lucide-react";
import { projectCategories } from "@/lib/seed";
import type { Project, ProjectSection } from "@/lib/types";

type Props = { initial: Project | null };

type FormState = {
  title: string;
  slug: string;
  kind: string;
  category: string;
  summary: string;
  year: string;
  status: string;
  visibility: "public" | "draft";
  featured: boolean;
  needsConfirmation: boolean;
  role: string;
  goal: string;
  problem: string;
  solution: string;
  architecture: string;
  designNotes: string;
  features: string;
  tech: string;
  sections: ProjectSection[];
  liveUrl: string;
  repoUrl: string;
  visual: "portfolio" | "studio" | "order";
  sort: number;
};

function toForm(p: Project | null): FormState {
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    kind: p?.kind ?? "",
    category: p?.category ?? "fullstack",
    summary: p?.summary ?? "",
    year: p?.year ?? "",
    status: p?.status ?? "پیش‌نویس",
    visibility: p?.visibility ?? "draft",
    featured: p?.featured ?? false,
    needsConfirmation: p?.needsConfirmation ?? true,
    role: p?.role ?? "",
    goal: p?.goal ?? "",
    problem: p?.problem ?? "",
    solution: p?.solution ?? "",
    architecture: p?.architecture ?? "",
    designNotes: p?.designNotes ?? "",
    features: (p?.features ?? []).join("\n"),
    tech: (p?.tech ?? []).join("، "),
    sections: p?.sections?.length ? p.sections : [{ heading: "", body: "" }],
    liveUrl: p?.liveUrl ?? "",
    repoUrl: p?.repoUrl ?? "",
    visual: (p?.visual as FormState["visual"]) ?? "portfolio",
    sort: p?.sort ?? 0,
  };
}

export default function ProjectForm({ initial }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => toForm(initial));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setOkMsg("");

    const payload = {
      slug: form.slug.trim().toLowerCase(),
      title: form.title.trim(),
      kind: form.kind.trim(),
      category: form.category,
      summary: form.summary.trim(),
      year: form.year.trim(),
      status: form.status.trim() || "پیش‌نویس",
      visibility: form.visibility,
      featured: form.featured,
      needsConfirmation: form.needsConfirmation,
      role: form.role.trim(),
      goal: form.goal.trim(),
      problem: form.problem.trim(),
      solution: form.solution.trim(),
      architecture: form.architecture.trim(),
      designNotes: form.designNotes.trim(),
      features: form.features
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      tech: form.tech
        .split(/[،,\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
      sections: form.sections
        .map((s) => ({ heading: s.heading.trim(), body: s.body.trim() }))
        .filter((s) => s.heading && s.body),
      liveUrl: form.liveUrl.trim(),
      repoUrl: form.repoUrl.trim(),
      visual: form.visual,
      sort: Number.isFinite(Number(form.sort)) ? Math.max(0, Math.round(Number(form.sort))) : 0,
    };

    try {
      const res = await fetch(
        initial ? `/api/admin/projects/${initial.id}` : "/api/admin/projects",
        {
          method: initial ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "ذخیره پروژه انجام نشد");
      } else {
        setOkMsg(initial ? "تغییرات پروژه ذخیره شد" : "پروژه جدید ساخته شد");
        if (!initial) {
          router.push(`/admin/projects/${json.id}`);
          router.refresh();
        } else {
          router.refresh();
        }
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-[12.5px] text-muted hover:text-body"
        >
          <ArrowRight size={14} strokeWidth={1.5} />
          بازگشت به پروژه‌ها
        </Link>
        <h1 className="display display-md mt-3">
          {initial ? `ویرایش پروژه: ${initial.title}` : "افزودن پروژه جدید"}
        </h1>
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

      <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
        <h2 className="text-[15px] font-semibold">اطلاعات اصلی</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-title" className="field-label">
              نام پروژه <span className="text-danger">*</span>
            </label>
            <input
              id="p-title"
              className="input"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              maxLength={200}
              required
            />
          </div>
          <div>
            <label htmlFor="p-slug" className="field-label">
              نشانی صفحه (slug) <span className="text-danger">*</span>
            </label>
            <input
              id="p-slug"
              className="input"
              dir="ltr"
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              placeholder="my-project"
              pattern="[a-z0-9-]+"
              maxLength={80}
              required
            />
            <p className="field-hint">فقط حروف کوچک انگلیسی، عدد و خط تیره. مثال: online-store</p>
          </div>
          <div>
            <label htmlFor="p-kind" className="field-label">
              نوع پروژه
            </label>
            <input
              id="p-kind"
              className="input"
              value={form.kind}
              onChange={(e) => set("kind", e.target.value)}
              placeholder="مثلاً وب‌سایت شرکتی"
              maxLength={100}
            />
          </div>
          <div>
            <label htmlFor="p-cat" className="field-label">
              دسته‌بندی
            </label>
            <select
              id="p-cat"
              className="select"
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {projectCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="p-summary" className="field-label">
              خلاصه پروژه
            </label>
            <textarea
              id="p-summary"
              className="textarea !min-h-[90px]"
              value={form.summary}
              onChange={(e) => set("summary", e.target.value)}
              maxLength={1000}
            />
          </div>
          <div>
            <label htmlFor="p-year" className="field-label">
              سال
            </label>
            <input
              id="p-year"
              className="input"
              value={form.year}
              onChange={(e) => set("year", e.target.value)}
              placeholder="۱۴۰۵"
              maxLength={20}
            />
          </div>
          <div>
            <label htmlFor="p-status" className="field-label">
              وضعیت نمایشی
            </label>
            <select
              id="p-status"
              className="select"
              value={form.status}
              onChange={(e) => set("status", e.target.value)}
            >
              <option value="منتشرشده">منتشرشده</option>
              <option value="در حال توسعه">در حال توسعه</option>
              <option value="پیش‌نویس">پیش‌نویس</option>
            </select>
          </div>
          <div>
            <label htmlFor="p-vis" className="field-label">
              نمایش در سایت
            </label>
            <select
              id="p-vis"
              className="select"
              value={form.visibility}
              onChange={(e) => set("visibility", e.target.value as FormState["visibility"])}
            >
              <option value="draft">پیش‌نویس (فقط در پنل)</option>
              <option value="public">عمومی (نمایش در سایت)</option>
            </select>
          </div>
          <div>
            <label htmlFor="p-visual" className="field-label">
              نوع تصویر پیش‌نمایش
            </label>
            <select
              id="p-visual"
              className="select"
              value={form.visual}
              onChange={(e) => set("visual", e.target.value as FormState["visual"])}
            >
              <option value="portfolio">وب‌سایت شخصی</option>
              <option value="studio">استودیوی طراحی</option>
              <option value="order">سفارش‌ساز</option>
            </select>
          </div>
          <div>
            <label htmlFor="p-sort" className="field-label">
              ترتیب نمایش
            </label>
            <input
              id="p-sort"
              type="number"
              min={0}
              max={999}
              className="input"
              dir="ltr"
              value={form.sort}
              onChange={(e) => set("sort", Number(e.target.value))}
            />
          </div>
          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <label className="flex items-center gap-2 text-[13.5px]">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              پروژه ویژه (نمایش در صفحه اصلی)
            </label>
            <label className="flex items-center gap-2 text-[13.5px]">
              <input
                type="checkbox"
                checked={form.needsConfirmation}
                onChange={(e) => set("needsConfirmation", e.target.checked)}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              نیازمند تأیید مالک سایت
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
        <h2 className="text-[15px] font-semibold">Case Study</h2>
        <div className="mt-4 grid gap-4">
          <div>
            <label htmlFor="p-role" className="field-label">
              نقش من در پروژه
            </label>
            <textarea
              id="p-role"
              className="textarea !min-h-[70px]"
              value={form.role}
              onChange={(e) => set("role", e.target.value)}
              maxLength={500}
            />
          </div>
          {(
            [
              ["goal", "هدف پروژه", "p-goal"],
              ["problem", "مسئله اصلی", "p-problem"],
              ["solution", "راه‌حل پیاده‌سازی‌شده", "p-solution"],
              ["architecture", "معماری و ساختار فنی", "p-arch"],
              ["designNotes", "جزئیات طراحی", "p-design"],
            ] as const
          ).map(([key, label, id]) => (
            <div key={key}>
              <label htmlFor={id} className="field-label">
                {label}
              </label>
              <textarea
                id={id}
                className="textarea"
                value={form[key]}
                onChange={(e) => set(key, e.target.value)}
                maxLength={6000}
              />
            </div>
          ))}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-features" className="field-label">
                امکانات مهم (هر خط یک مورد)
              </label>
              <textarea
                id="p-features"
                className="textarea"
                value={form.features}
                onChange={(e) => set("features", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="p-tech" className="field-label">
                تکنولوژی‌ها (با ویرگول یا خط جدید جدا کنید)
              </label>
              <textarea
                id="p-tech"
                className="textarea"
                value={form.tech}
                onChange={(e) => set("tech", e.target.value)}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="field-label !mb-0">بخش‌های اضافه Case Study</span>
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => set("sections", [...form.sections, { heading: "", body: "" }])}
              >
                <Plus size={14} strokeWidth={1.5} />
                افزودن بخش
              </button>
            </div>
            <div className="mt-3 flex flex-col gap-3">
              {form.sections.map((section, i) => (
                <div
                  key={i}
                  className="rounded-[10px] border border-[rgba(20,26,33,0.1)] bg-white p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      className="input !h-10"
                      placeholder="عنوان بخش"
                      value={section.heading}
                      onChange={(e) => {
                        const next = form.sections.map((s, idx) =>
                          idx === i ? { ...s, heading: e.target.value } : s,
                        );
                        set("sections", next);
                      }}
                      maxLength={200}
                    />
                    <button
                      type="button"
                      className="inline-flex h-10 w-10 flex-none items-center justify-center rounded-[8px] border border-[rgba(20,26,33,0.14)] text-muted hover:border-danger hover:text-danger"
                      aria-label="حذف بخش"
                      onClick={() =>
                        set(
                          "sections",
                          form.sections.filter((_, idx) => idx !== i),
                        )
                      }
                    >
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                  </div>
                  <textarea
                    className="textarea mt-2 !min-h-[80px]"
                    placeholder="متن این بخش"
                    value={section.body}
                    onChange={(e) => {
                      const next = form.sections.map((s, idx) =>
                        idx === i ? { ...s, body: e.target.value } : s,
                      );
                      set("sections", next);
                    }}
                    maxLength={4000}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-live" className="field-label">
                لینک نسخه زنده
              </label>
              <input
                id="p-live"
                className="input"
                dir="ltr"
                value={form.liveUrl}
                onChange={(e) => set("liveUrl", e.target.value)}
                placeholder="https://..."
                maxLength={500}
              />
            </div>
            <div>
              <label htmlFor="p-repo" className="field-label">
                لینک مخزن کد (در صورت مجاز بودن انتشار)
              </label>
              <input
                id="p-repo"
                className="input"
                dir="ltr"
                value={form.repoUrl}
                onChange={(e) => set("repoUrl", e.target.value)}
                placeholder="https://github.com/..."
                maxLength={500}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-accent" disabled={saving}>
          <Save size={17} strokeWidth={1.5} />
          {saving ? "در حال ذخیره…" : initial ? "ذخیره تغییرات" : "ساخت پروژه"}
        </button>
        <Link href="/admin/projects" className="btn btn-ghost">
          انصراف
        </Link>
      </div>
    </form>
  );
}
