"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Save } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

type Props = { settings: SiteSettings };

type TabId = "hero" | "home" | "contact" | "about" | "order" | "seo";

const tabs: { id: TabId; label: string }[] = [
  { id: "hero", label: "هویت و Hero" },
  { id: "home", label: "صفحه اصلی" },
  { id: "contact", label: "اطلاعات تماس" },
  { id: "about", label: "درباره من و تماس" },
  { id: "order", label: "سفارش‌ساز و مسیر همکاری" },
  { id: "seo", label: "SEO" },
];

function budgetsToText(settings: SiteSettings): string {
  return settings.budgets.map((b) => `${b.id} | ${b.label}`).join("\n");
}

function parseBudgets(text: string): { id: string; label: string }[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, i) => {
      const [a, ...rest] = line.split("|");
      if (rest.length) return { id: a.trim() || `budget-${i + 1}`, label: rest.join("|").trim() };
      return { id: `budget-${i + 1}`, label: a.trim() };
    })
    .filter((b) => b.label);
}

export default function ContentAdmin({ settings: initial }: Props) {
  const router = useRouter();
  const [s, setS] = useState<SiteSettings>(initial);
  const [budgetsText, setBudgetsText] = useState(budgetsToText(initial));
  const [timelinesText, setTimelinesText] = useState(initial.timelines.join("\n"));
  const [processText, setProcessText] = useState(
    initial.processSteps.map((p) => `${p.title} | ${p.description}`).join("\n"),
  );
  const [tab, setTab] = useState<TabId>("hero");
  const [busy, setBusy] = useState(false);
  const [okMsg, setOkMsg] = useState("");
  const [error, setError] = useState("");

  function set<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setS((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setOkMsg("");
    setError("");

    const processSteps = processText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [title, ...rest] = line.split("|");
        return { title: title.trim(), description: rest.join("|").trim() };
      })
      .filter((p) => p.title && p.description);

    const payload: SiteSettings = {
      ...s,
      budgets: parseBudgets(budgetsText),
      timelines: timelinesText
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean),
      processSteps: processSteps.length ? processSteps : s.processSteps,
    };

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "ذخیره محتوا انجام نشد");
      } else {
        setS(json.settings);
        setOkMsg("محتوای سایت ذخیره شد");
        router.refresh();
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div>
        <h1 className="display display-md">محتوای سایت</h1>
        <p className="mt-1 max-w-[640px] text-[13px] leading-[1.9] text-muted">
          همه متن‌های اصلی، عنوان بخش‌های صفحه اصلی، اطلاعات تماس، گزینه‌های بودجه و مراحل همکاری را
          بدون تغییر کد ویرایش کنید. برای دیدن هر بخش، زبانه آن را انتخاب کنید.
        </p>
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

      <div
        className="no-scrollbar sticky top-0 z-10 -mx-1 flex gap-1.5 overflow-x-auto rounded-[12px] border border-[rgba(20,26,33,0.1)] bg-paper-50/95 px-2 py-2 backdrop-blur"
        role="tablist"
        aria-label="بخش‌های محتوای سایت"
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`h-9 flex-none rounded-[8px] px-3.5 text-[13px] transition-colors ${
                active
                  ? "bg-ink-900 font-medium text-paper-50"
                  : "text-muted hover:bg-paper-200 hover:text-body"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "hero" ? (
        <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
          <h2 className="text-[15px] font-semibold">هویت و صفحه اصلی (Hero)</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-brandfa" className="field-label">
                نام فارسی <span className="text-danger">*</span>
              </label>
              <input
                id="c-brandfa"
                className="input"
                value={s.brandFa}
                onChange={(e) => set("brandFa", e.target.value)}
                maxLength={100}
              />
            </div>
            <div>
              <label htmlFor="c-branden" className="field-label">
                نام انگلیسی
              </label>
              <input
                id="c-branden"
                className="input"
                dir="ltr"
                value={s.brandEn}
                onChange={(e) => set("brandEn", e.target.value)}
                maxLength={100}
              />
            </div>
            <div>
              <label htmlFor="c-studio" className="field-label">
                نام استودیو
              </label>
              <input
                id="c-studio"
                className="input"
                value={s.studioFa}
                onChange={(e) => set("studioFa", e.target.value)}
                maxLength={120}
              />
            </div>
            <div>
              <label htmlFor="c-rolefa" className="field-label">
                عنوان فارسی
              </label>
              <input
                id="c-rolefa"
                className="input"
                value={s.roleFa}
                onChange={(e) => set("roleFa", e.target.value)}
                maxLength={150}
              />
            </div>
            <div>
              <label htmlFor="c-roleen" className="field-label">
                عنوان انگلیسی
              </label>
              <input
                id="c-roleen"
                className="input"
                dir="ltr"
                value={s.roleEn}
                onChange={(e) => set("roleEn", e.target.value)}
                maxLength={150}
              />
            </div>
            <div>
              <label htmlFor="c-avail" className="field-label">
                وضعیت پذیرش پروژه (خالی = مخفی)
              </label>
              <input
                id="c-avail"
                className="input"
                value={s.availability}
                onChange={(e) => set("availability", e.target.value)}
                placeholder="مثلاً پذیرش پروژه جدید"
                maxLength={100}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-heroeye" className="field-label">
                متن بالای تیتر Hero
              </label>
              <input
                id="c-heroeye"
                className="input"
                value={s.heroEyebrow}
                onChange={(e) => set("heroEyebrow", e.target.value)}
                maxLength={150}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-herotitle" className="field-label">
                تیتر اصلی Hero
              </label>
              <textarea
                id="c-herotitle"
                className="textarea !min-h-[80px]"
                value={s.heroTitle}
                onChange={(e) => set("heroTitle", e.target.value)}
                maxLength={300}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-herolead" className="field-label">
                متن توضیحی Hero
              </label>
              <textarea
                id="c-herolead"
                className="textarea"
                value={s.heroLead}
                onChange={(e) => set("heroLead", e.target.value)}
                maxLength={1000}
              />
            </div>
          </div>
        </section>
      ) : null}

      {tab === "home" ? (
        <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
          <h2 className="text-[15px] font-semibold">عنوان‌های بخش‌های صفحه اصلی</h2>
          <p className="mt-1 text-[12px] text-muted">
            عنوان‌های اصلی بخش‌های نمونه‌کارها، خدمات، دست‌ها، مسیر همکاری، استودیو و دعوت پایانی.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-worktitle" className="field-label">
                عنوان بخش نمونه‌کارها
              </label>
              <input
                id="c-worktitle"
                className="input"
                value={s.workTitle}
                onChange={(e) => set("workTitle", e.target.value)}
                maxLength={200}
              />
            </div>
            <div>
              <label htmlFor="c-servicestitle" className="field-label">
                عنوان بخش خدمات
              </label>
              <input
                id="c-servicestitle"
                className="input"
                value={s.servicesTitle}
                onChange={(e) => set("servicesTitle", e.target.value)}
                maxLength={200}
              />
            </div>
            <div>
              <label htmlFor="c-skillstitle" className="field-label">
                عنوان بخش دست‌ها و مهارت‌ها
              </label>
              <input
                id="c-skillstitle"
                className="input"
                value={s.skillsTitle}
                onChange={(e) => set("skillsTitle", e.target.value)}
                maxLength={200}
              />
            </div>
            <div>
              <label htmlFor="c-processtitle" className="field-label">
                عنوان بخش مسیر همکاری
              </label>
              <input
                id="c-processtitle"
                className="input"
                value={s.processTitle}
                onChange={(e) => set("processTitle", e.target.value)}
                maxLength={200}
              />
            </div>
            <div>
              <label htmlFor="c-studiotitle" className="field-label">
                عنوان بخش استودیوی طراحی
              </label>
              <input
                id="c-studiotitle"
                className="input"
                value={s.studioTitle}
                onChange={(e) => set("studioTitle", e.target.value)}
                maxLength={200}
              />
            </div>
            <div>
              <label htmlFor="c-ctatitle" className="field-label">
                عنوان بخش پایانی (CTA)
              </label>
              <input
                id="c-ctatitle"
                className="input"
                value={s.ctaTitle}
                onChange={(e) => set("ctaTitle", e.target.value)}
                maxLength={300}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-studioload" className="field-label">
                متن توضیحی استودیوی طراحی
              </label>
              <textarea
                id="c-studioload"
                className="textarea !min-h-[80px]"
                value={s.studioLead}
                onChange={(e) => set("studioLead", e.target.value)}
                maxLength={1000}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-ctalead" className="field-label">
                متن توضیحی بخش پایانی (CTA)
              </label>
              <textarea
                id="c-ctalead"
                className="textarea !min-h-[80px]"
                value={s.ctaLead}
                onChange={(e) => set("ctaLead", e.target.value)}
                maxLength={1000}
              />
            </div>
          </div>
        </section>
      ) : null}

      {tab === "contact" ? (
        <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
          <h2 className="text-[15px] font-semibold">اطلاعات تماس و شبکه‌های اجتماعی</h2>
          <p className="mt-1 text-[12px] text-muted">
            فقط اطلاعات واقعی و تأییدشده را وارد کنید. فیلد خالی نمایش داده نمی‌شود.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-email" className="field-label">
                ایمیل
              </label>
              <input
                id="c-email"
                type="email"
                className="input"
                dir="ltr"
                value={s.contactEmail}
                onChange={(e) => set("contactEmail", e.target.value)}
                maxLength={200}
              />
            </div>
            <div>
              <label htmlFor="c-phone" className="field-label">
                شماره تماس
              </label>
              <input
                id="c-phone"
                className="input"
                dir="ltr"
                value={s.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+98..."
                maxLength={40}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-loc" className="field-label">
                موقعیت (شهر / کشور)
              </label>
              <input
                id="c-loc"
                className="input"
                value={s.location}
                onChange={(e) => set("location", e.target.value)}
                maxLength={100}
              />
            </div>
            {(
              [
                ["github", "GitHub"],
                ["linkedin", "LinkedIn"],
                ["instagram", "Instagram"],
                ["telegram", "Telegram"],
                ["x", "X"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label htmlFor={`c-s-${key}`} className="field-label">
                  {label}
                </label>
                <input
                  id={`c-s-${key}`}
                  className="input"
                  dir="ltr"
                  value={s.socials[key]}
                  onChange={(e) => set("socials", { ...s.socials, [key]: e.target.value })}
                  placeholder="https://..."
                  maxLength={300}
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "about" ? (
        <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
          <h2 className="text-[15px] font-semibold">درباره من و تماس</h2>
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <label htmlFor="c-aboutlead" className="field-label">
                معرفی کوتاه
              </label>
              <textarea
                id="c-aboutlead"
                className="textarea !min-h-[80px]"
                value={s.aboutLead}
                onChange={(e) => set("aboutLead", e.target.value)}
                maxLength={1000}
              />
            </div>
            <div>
              <label htmlFor="c-aboutbody" className="field-label">
                متن کامل درباره من (پاراگراف‌ها با یک خط خالی جدا شوند)
              </label>
              <textarea
                id="c-aboutbody"
                className="textarea !min-h-[180px]"
                value={s.aboutBody}
                onChange={(e) => set("aboutBody", e.target.value)}
                maxLength={6000}
              />
            </div>
            <div>
              <label htmlFor="c-principles" className="field-label">
                اصول کاری (هر خط یک مورد)
              </label>
              <textarea
                id="c-principles"
                className="textarea"
                value={s.aboutPrinciples}
                onChange={(e) => set("aboutPrinciples", e.target.value)}
                maxLength={3000}
              />
            </div>
            <div>
              <label htmlFor="c-contactintro" className="field-label">
                متن معرفی صفحه تماس
              </label>
              <textarea
                id="c-contactintro"
                className="textarea !min-h-[80px]"
                value={s.contactIntro}
                onChange={(e) => set("contactIntro", e.target.value)}
                maxLength={2000}
              />
            </div>
          </div>
        </section>
      ) : null}

      {tab === "order" ? (
        <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
          <h2 className="text-[15px] font-semibold">سفارش‌ساز و مسیر همکاری</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-budgets" className="field-label">
                گزینه‌های بودجه (هر خط: شناسه | عنوان)
              </label>
              <textarea
                id="c-budgets"
                className="textarea"
                value={budgetsText}
                onChange={(e) => setBudgetsText(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="c-timelines" className="field-label">
                گزینه‌های زمان‌بندی (هر خط یک مورد)
              </label>
              <textarea
                id="c-timelines"
                className="textarea"
                value={timelinesText}
                onChange={(e) => setTimelinesText(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-process" className="field-label">
                مراحل همکاری (هر خط: عنوان | توضیح)
              </label>
              <textarea
                id="c-process"
                className="textarea !min-h-[180px]"
                value={processText}
                onChange={(e) => setProcessText(e.target.value)}
              />
            </div>
          </div>
        </section>
      ) : null}

      {tab === "seo" ? (
        <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
          <h2 className="text-[15px] font-semibold">SEO</h2>
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <label htmlFor="c-seotitle" className="field-label">
                عنوان SEO
              </label>
              <input
                id="c-seotitle"
                className="input"
                value={s.seoTitle}
                onChange={(e) => set("seoTitle", e.target.value)}
                maxLength={200}
              />
            </div>
            <div>
              <label htmlFor="c-seodesc" className="field-label">
                توضیح SEO
              </label>
              <textarea
                id="c-seodesc"
                className="textarea !min-h-[80px]"
                value={s.seoDescription}
                onChange={(e) => set("seoDescription", e.target.value)}
                maxLength={400}
              />
            </div>
            <div>
              <label htmlFor="c-siteurl" className="field-label">
                نشانی سایت (برای نقشه سایت)
              </label>
              <input
                id="c-siteurl"
                className="input"
                dir="ltr"
                value={s.siteUrl}
                onChange={(e) => set("siteUrl", e.target.value)}
                maxLength={300}
              />
              <p className="field-hint">در محیط اجرا، متغیر NEXT_PUBLIC_SITE_URL اولویت دارد.</p>
            </div>
          </div>
        </section>
      ) : null}

      <div className="sticky bottom-3 z-10 flex items-center gap-3 rounded-[12px] border border-[rgba(20,26,33,0.12)] bg-paper-50/95 p-3 shadow-[0_12px_30px_-20px_rgba(11,16,22,0.4)]">
        <button type="submit" className="btn btn-accent" disabled={busy}>
          <Save size={17} strokeWidth={1.5} />
          {busy ? "در حال ذخیره…" : "ذخیره محتوای سایت"}
        </button>
        <span className="text-[12px] text-muted">تغییرات بلافاصله در سایت اعمال می‌شود.</span>
      </div>
    </form>
  );
}
