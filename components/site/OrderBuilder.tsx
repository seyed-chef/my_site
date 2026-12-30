"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  Paperclip,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import StudioPreview from "./StudioPreview";
import {
  CUSTOM_PALETTE_ID,
  buildCustomPalette,
  fonts,
  getFont,
  getMotion,
  getStyle,
  motions,
  palettes,
  resolvePalette,
  styles,
} from "@/lib/design-presets";
import {
  artisticDetailOptions,
  commonPages,
  featureOptions,
  infrastructureOptions,
  preferredMethods,
  projectGoals,
  projectTypes,
} from "@/lib/order-options";
import type { BudgetOption, CustomPaletteChoice, OrderData } from "@/lib/types";
import { formatBytes, formatDateFa, formatNumberFa, toEnDigits, toFaDigits } from "@/lib/utils";

const DRAFT_KEY = "shs-order-draft-v1";
const MAX_FILES = 5;

const steps = [
  { key: "type", title: "نوع پروژه", hint: "چه چیزی می‌خواهید بسازیم؟" },
  { key: "goal", title: "هدف پروژه", hint: "مهم‌ترین نتیجه‌ای که از سایت می‌خواهید چیست؟" },
  { key: "business", title: "شناخت کسب‌وکار", hint: "کمی از برند، مخاطب و بازارتان بگویید." },
  {
    key: "style",
    title: "سبک، رنگ و هنر",
    hint: "سبک و رنگ را انتخاب کنید و جزئیات هنری را بنویسید؛ پیش‌نمایش زنده است.",
  },
  { key: "pages", title: "صفحات", hint: "صفحاتی که لازم دارید را انتخاب کنید." },
  { key: "features", title: "امکانات", hint: "چه قابلیت‌هایی باید در سایت باشد؟" },
  { key: "content", title: "محتوا", hint: "چه محتوایی از قبل آماده دارید؟" },
  {
    key: "infrastructure",
    title: "زیرساخت، دامنه و میزبانی",
    hint: "دامنه و سرور را دارید یا باید تهیه کنیم؟",
  },
  { key: "references", title: "نمونه‌های مورد علاقه", hint: "سایت‌هایی که ظاهر یا حس آن‌ها را می‌پسندید." },
  { key: "budget", title: "بودجه و زمان", hint: "محدوده تقریبی بودجه و زمان‌بندی مورد انتظار." },
  { key: "contact", title: "اطلاعات تماس", hint: "چطور با شما تماس بگیریم؟" },
  { key: "review", title: "مرور و ارسال", hint: "پاسخ‌ها را بررسی کنید و سفارش را ثبت کنید." },
];

type UploadedFile = { id: string; name: string; size: number };

type Props = {
  budgets: BudgetOption[];
  timelines: string[];
  initial: {
    styleId: string;
    paletteId: string;
    fontId: string;
    motionId: string;
    customPalette?: CustomPaletteChoice | null;
    radiusOverride?: number | null;
    densityOverride?: OrderData["style"]["densityOverride"];
    fromStudio?: boolean;
    service?: string;
  };
};

function buildInitialData(initial: Props["initial"]): OrderData {
  return {
    service: initial.service ?? "",
    projectType: "",
    goal: "",
    business: {
      brandName: "",
      field: "",
      description: "",
      audience: "",
      market: "",
      competitors: "",
    },
    style: {
      styleId: initial.styleId,
      paletteId: initial.paletteId,
      fontId: initial.fontId,
      motionId: initial.motionId,
      customPalette: initial.customPalette ?? null,
      radiusOverride: initial.radiusOverride ?? null,
      densityOverride: initial.densityOverride ?? null,
      customColors: "",
      artisticDetails: [],
      artisticNote: "",
    },
    infrastructure: {
      domain: "",
      hosting: "",
      email: "",
      notes: "",
    },
    pages: [],
    customPages: [],
    features: [],
    customFeatures: [],
    content: {
      hasLogo: false,
      hasImages: false,
      hasTexts: false,
      hasPortfolio: false,
      hasVideo: false,
      hasReferences: false,
      notes: "",
    },
    references: [{ url: "", note: "" }],
    budget: "",
    timeline: "",
    contact: { name: "", email: "", phone: "", preferred: "", note: "" },
  };
}

function validateStep(step: number, d: OrderData): Record<string, string> {
  const e: Record<string, string> = {};
  if (step === 0 && !d.projectType) e.projectType = "یک گزینه انتخاب کنید";
  if (step === 1 && !d.goal) e.goal = "هدف پروژه را انتخاب کنید";
  if (step === 2) {
    if (d.business.brandName.trim().length < 2) e.brandName = "نام برند یا کسب‌وکار را وارد کنید";
    if (d.business.field.trim().length < 2) e.field = "حوزه فعالیت را وارد کنید";
  }
  if (step === 4 && d.pages.length === 0 && d.customPages.length === 0) {
    e.pages = "حداقل یک صفحه انتخاب کنید یا صفحه اختصاصی اضافه کنید";
  }
  if (step === 7) {
    if (!d.infrastructure.domain) e.domain = "وضعیت دامنه را مشخص کنید";
    if (!d.infrastructure.hosting) e.hosting = "وضعیت سرور یا هاست را مشخص کنید";
  }
  if (step === 8) {
    const bad = d.references.find(
      (r) => r.url.trim() && !/^(https?:\/\/|www\.)[^\s]+$/i.test(r.url.trim()),
    );
    if (bad) e.references = "نشانی نمونه باید با http یا https شروع شود";
  }
  if (step === 9) {
    if (!d.budget) e.budget = "محدوده بودجه را انتخاب کنید";
    if (!d.timeline) e.timeline = "زمان‌بندی را انتخاب کنید";
  }
  if (step === 10) {
    if (d.contact.name.trim().length < 2) e.name = "نام و نام خانوادگی را وارد کنید";
    const wantsEmail = d.contact.preferred === "ایمیل";
    const email = d.contact.email.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      e.email = "ایمیل معتبر وارد کنید";
    } else if (!email && wantsEmail) {
      e.email = "ایمیل معتبر وارد کنید";
    }
    const phone = normalizePhone(d.contact.phone);
    if (phone && !/^[0-9+\-()\s]{6,30}$/.test(phone)) {
      e.phone = "شماره تماس معتبر وارد کنید";
    } else if (!phone && !wantsEmail) {
      e.phone = "شماره تماس معتبر وارد کنید";
    }
    if (!d.contact.preferred) e.preferred = "روش ارتباط ترجیحی را انتخاب کنید";
  }
  return e;
}

/** Persian/Arabic digits typed by an Iranian keyboard become English digits. */
function normalizePhone(value: string): string {
  return toEnDigits(value).trim();
}

function validateAll(d: OrderData): Record<string, string> {
  let all: Record<string, string> = {};
  for (const s of [0, 1, 2, 4, 7, 9, 10]) {
    all = { ...all, ...validateStep(s, d) };
  }
  return all;
}

export default function OrderBuilder({ budgets, timelines, initial }: Props) {
  const [data, setData] = useState<OrderData>(() => buildInitialData(initial));
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<{ id: string; createdAt: string } | null>(null);
  const [restored, setRestored] = useState(false);
  const [staleDraft, setStaleDraft] = useState(false);
  const [customPage, setCustomPage] = useState("");
  const [customFeature, setCustomFeature] = useState("");
  const hydrated = useRef(false);
  const topRef = useRef<HTMLDivElement | null>(null);

  /* Restore draft or apply studio selection.
   * localStorage only exists on the client, so the saved draft is merged after
   * mount. Reading it in a lazy initial state would break SSR hydration.
   */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    let draft: {
      data?: OrderData;
      step?: number;
      maxStep?: number;
      files?: UploadedFile[];
      savedAt?: number;
    } | null = null;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) draft = JSON.parse(raw);
    } catch {
      draft = null;
    }

    if (draft && draft.data) {
      const base = buildInitialData(initial);
      const merged: OrderData = {
        ...base,
        ...draft.data,
        service: initial.service || draft.data.service || "",
        business: { ...base.business, ...draft.data.business },
        style: initial.fromStudio
          ? base.style
          : { ...base.style, ...draft.data.style },
        infrastructure: { ...base.infrastructure, ...draft.data.infrastructure },
        content: { ...base.content, ...draft.data.content },
        contact: { ...base.contact, ...draft.data.contact },
        references:
          Array.isArray(draft.data.references) && draft.data.references.length
            ? draft.data.references
            : base.references,
        pages: Array.isArray(draft.data.pages) ? draft.data.pages : [],
        features: Array.isArray(draft.data.features) ? draft.data.features : [],
        customPages: Array.isArray(draft.data.customPages) ? draft.data.customPages : [],
        customFeatures: Array.isArray(draft.data.customFeatures) ? draft.data.customFeatures : [],
      };
      setData(merged);
      const savedStep = Math.min(Math.max(0, draft.step ?? 0), steps.length - 1);
      setStep(savedStep);
      setMaxStep(Math.min(Math.max(savedStep, draft.maxStep ?? savedStep), steps.length - 1));
      if (Array.isArray(draft.files)) setFiles(draft.files);
      /* Draft files are deleted from the server after 7 days. Tell the customer
       * when a restored draft is that old instead of failing later. */
      const savedAt = typeof draft.savedAt === "number" ? draft.savedAt : 0;
      setStaleDraft(savedAt > 0 && Date.now() - savedAt > 7 * 24 * 60 * 60 * 1000);
      setRestored(true);
    }

    hydrated.current = true;
  }, [initial]);
  /* eslint-enable react-hooks/set-state-in-effect */

  /* Autosave draft */
  useEffect(() => {
    if (!hydrated.current || result) return;
    const handle = window.setTimeout(() => {
      try {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ data, step, maxStep, files, savedAt: Date.now() }),
        );
      } catch {
        /* storage full or blocked: ignore */
      }
    }, 300);
    return () => window.clearTimeout(handle);
  }, [data, step, maxStep, files, result]);

  const update = useCallback((patch: Partial<OrderData>) => {
    setData((prev) => ({ ...prev, ...patch }));
  }, []);

  const setBusiness = (key: keyof OrderData["business"], value: string) => {
    setData((prev) => ({ ...prev, business: { ...prev.business, [key]: value } }));
  };

  const setContact = (key: keyof OrderData["contact"], value: string) => {
    setData((prev) => ({ ...prev, contact: { ...prev.contact, [key]: value } }));
  };

  const setStyle = (patch: Partial<OrderData["style"]>) => {
    setData((prev) => ({ ...prev, style: { ...prev.style, ...patch } }));
  };

  const setContent = (patch: Partial<OrderData["content"]>) => {
    setData((prev) => ({ ...prev, content: { ...prev.content, ...patch } }));
  };

  const setInfrastructure = (patch: Partial<OrderData["infrastructure"]>) => {
    setData((prev) => ({ ...prev, infrastructure: { ...prev.infrastructure, ...patch } }));
    setErrors({});
  };

  const typeDef = projectTypes.find((t) => t.id === data.projectType);
  const suggestedPages = useMemo(() => {
    const base = typeDef?.pages ?? [];
    const merged = [...base, ...commonPages];
    return Array.from(new Set(merged));
  }, [typeDef]);

  const goalDef = projectGoals.find((g) => g.id === data.goal);
  const currentStyle = getStyle(data.style.styleId);
  const currentPalette = resolvePalette(data.style.paletteId, data.style.customPalette);
  const currentFont = getFont(data.style.fontId);
  const currentMotion = getMotion(data.style.motionId);
  const needsPurchase = [data.infrastructure.domain, data.infrastructure.hosting, data.infrastructure.email].includes(
    "need",
  );

  function goTo(next: number) {
    setErrors({});
    setStep(next);
    setMaxStep((m) => Math.max(m, next));
    if (topRef.current) {
      const top = topRef.current.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }

  function next() {
    const stepErrors = validateStep(step, data);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length) return;
    goTo(Math.min(step + 1, steps.length - 1));
  }

  function prev() {
    goTo(Math.max(step - 1, 0));
  }

  function toggleList(list: string[], value: string): string[] {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  }

  function addCustomPage() {
    const value = customPage.trim();
    if (!value) return;
    if (data.customPages.length >= 10) return;
    if (!data.customPages.includes(value)) {
      update({ customPages: [...data.customPages, value] });
    }
    setCustomPage("");
  }

  function addCustomFeature() {
    const value = customFeature.trim();
    if (!value) return;
    if (data.customFeatures.length >= 10) return;
    if (!data.customFeatures.includes(value)) {
      update({ customFeatures: [...data.customFeatures, value] });
    }
    setCustomFeature("");
  }

  async function handleFiles(list: FileList | null) {
    if (!list || !list.length) return;
    setUploadError("");
    const remaining = MAX_FILES - files.length;
    if (remaining <= 0) {
      setUploadError(`حداکثر ${formatNumberFa(MAX_FILES)} فایل برای هر سفارش مجاز است`);
      return;
    }
    const chosen = Array.from(list).slice(0, remaining);
    const form = new FormData();
    for (const f of chosen) form.append("files", f);
    setUploading(true);
    try {
      const res = await fetch("/api/uploads", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setUploadError(json.error || "آپلود فایل انجام نشد");
      } else {
        setFiles((prev) => [...prev, ...(json.files as UploadedFile[])]);
      }
    } catch {
      setUploadError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setUploading(false);
    }
  }

  async function submitOrder() {
    const allErrors = validateAll(data);
    setErrors(allErrors);
    if (Object.keys(allErrors).length) {
      setSubmitError("بعضی پاسخ‌ها ناقص یا نامعتبر است. مراحل مشخص‌شده را اصلاح کنید.");
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const payload: OrderData = {
        ...data,
        contact: { ...data.contact, phone: normalizePhone(data.contact.phone) },
      };
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: payload, fileIds: files.map((f) => f.id) }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        /* Files from an old draft can expire on the server. Remove them from
         * the list so the customer sees exactly what must be uploaded again. */
        const missing: string[] = Array.isArray(json.missingFileIds) ? json.missingFileIds : [];
        if (missing.length) {
          setFiles((prev) => prev.filter((f) => !missing.includes(f.id)));
        }
        setSubmitError(json.error || "ثبت سفارش انجام نشد");
      } else {
        setResult({ id: json.id, createdAt: json.createdAt });
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          /* ignore */
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setSubmitError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetAll() {
    setData(buildInitialData(initial));
    setFiles([]);
    setStep(0);
    setMaxStep(0);
    setErrors({});
    setResult(null);
    setRestored(false);
    setStaleDraft(false);
    setSubmitError("");
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
  }

  function startOver() {
    if (window.confirm("پیش‌نویس فعلی پاک شود و از ابتدا شروع کنیم؟")) resetAll();
  }

  /* ----------------------------- Success ----------------------------- */
  if (result) {
    return (
      <div ref={topRef} className="mx-auto max-w-[720px]">
        <div className="panel px-6 py-10 text-center sm:px-10 sm:py-12">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent text-ink-950">
            <Check size={26} strokeWidth={2} />
          </span>
          <h2 className="display display-md mt-6">سفارش شما ثبت شد</h2>
          <p className="mx-auto mt-3 max-w-[460px] text-[14.5px] leading-[1.95] text-muted">
            اطلاعات پروژه با موفقیت ذخیره شد. این شناسه را نگه دارید؛ برای پیگیری سفارش به آن نیاز
            دارید.
          </p>
          <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-[10px] border border-[rgba(238,242,247,0.14)] bg-ink-800 px-5 py-3">
            <span className="mono-index text-[11px] text-muted">شناسه سفارش</span>
            <span className="mono-index text-[18px] font-medium tracking-wide text-body" dir="ltr">
              {result.id}
            </span>
          </div>
          <p className="mt-3 text-[12px] text-muted">
            تاریخ ثبت: {formatDateFa(result.createdAt)}
            {files.length ? ` · ${formatNumberFa(files.length)} فایل پیوست` : ""}
          </p>
          <div className="ticks mx-auto mt-8 max-w-[260px] text-body" aria-hidden="true" />
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="btn btn-accent">
              بازگشت به صفحه اصلی
            </Link>
            <button type="button" className="btn btn-outline-light" onClick={resetAll}>
              ثبت سفارش دیگر
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ----------------------------- Builder ----------------------------- */
  const progress = Math.round(((step + 1) / steps.length) * 100);
  const stepErrorCount = Object.keys(validateAll(data)).length;

  return (
    <div ref={topRef} className="mx-auto max-w-[960px]">
      {restored ? (
        <div
          className={`mb-4 flex flex-col items-start justify-between gap-3 rounded-[10px] border px-4 py-3 text-[13px] sm:flex-row sm:items-center ${
            staleDraft
              ? "border-warn/35 bg-warn/5"
              : "border-accent/25 bg-accent-soft"
          }`}
        >
          <span className="flex items-start gap-2 text-body">
            <RotateCcw size={15} strokeWidth={1.5} className="mt-1 flex-none text-accent" />
            {staleDraft ? (
              <span>
                پیش‌نویس قبلی شما بازیابی شد، اما بیش از ۷ روز از ذخیره آن گذشته است. اگر در مرحله
                «محتوا» فایل پیوست کرده بودید، لطفاً دوباره بارگذاری کنید؛ فایل‌های قدیمی ممکن است
                پاک شده باشند.
              </span>
            ) : (
              <span>پیش‌نویس قبلی شما بازیابی شد. می‌توانید از همان‌جا ادامه دهید.</span>
            )}
          </span>
          <button type="button" onClick={startOver} className="text-[12.5px] font-medium text-accent hover:underline">
            شروع از نو
          </button>
        </div>
      ) : null}

      {/* Progress header */}
      <div className="rounded-[14px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="mono-index text-muted">
            مرحله {toFaDigits(step + 1)} از {toFaDigits(steps.length)}
          </span>
          <span className="text-[12.5px] text-muted">{progress}٪ تکمیل شده</span>
        </div>
        <div className="mt-3 flex gap-1" aria-hidden="true">
          {steps.map((s, i) => (
            <span
              key={s.key}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                i <= step ? "bg-accent" : "bg-ink-700"
              }`}
            />
          ))}
        </div>
        <div className="no-scrollbar mt-4 hidden gap-1 overflow-x-auto md:flex">
          {steps.map((s, i) => {
            const reachable = i <= maxStep;
            return (
              <button
                key={s.key}
                type="button"
                disabled={!reachable}
                onClick={() => reachable && goTo(i)}
                aria-current={i === step ? "step" : undefined}
                className={`flex-none rounded-[6px] px-2.5 py-1.5 text-[12px] transition-colors ${
                  i === step
                    ? "bg-ink-700 text-paper-50"
                    : reachable
                      ? "text-muted hover:bg-ink-700 hover:text-body"
                      : "cursor-not-allowed text-muted"
                }`}
              >
                {toFaDigits(i + 1)}. {s.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step body */}
      <div className="mt-4 rounded-[16px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-5 sm:p-8">
        <div key={step} className="step-enter">
          <p className="eyebrow">
            <span className="mono-index text-accent">{toFaDigits(String(step + 1).padStart(2, "0"))}</span>
            <span className="ticks-short" aria-hidden="true" />
            <span>{steps[step].title}</span>
          </p>
          <h2 className="display display-md mt-3">{steps[step].hint}</h2>

          <div className="mt-7">
            {step === 0 ? (
              <div role="radiogroup" aria-label="نوع پروژه" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {projectTypes.map((t) => {
                  const active = data.projectType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        const patch: Partial<OrderData> = { projectType: t.id };
                        if (t.id === "personal" || t.id === "portfolio") {
                          patch.goal = data.goal || "brand";
                        }
                        update(patch);
                        setErrors({});
                      }}
                      className={`choice ${active ? "is-active" : ""}`}
                    >
                      <span className="choice-title">{t.label}</span>
                      <span className="choice-note">{t.note}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
            {errors.projectType ? <p className="field-error">{errors.projectType}</p> : null}

            {step === 1 ? (
              <div role="radiogroup" aria-label="هدف پروژه" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {projectGoals.map((g) => {
                  const active = data.goal === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        update({ goal: g.id });
                        setErrors({});
                      }}
                      className={`choice ${active ? "is-active" : ""}`}
                    >
                      <span className="choice-title">{g.label}</span>
                      <span className="choice-note">{g.note}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
            {errors.goal ? <p className="field-error">{errors.goal}</p> : null}

            {step === 2 ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="b-brand" className="field-label">
                    نام برند یا کسب‌وکار <span className="text-danger">*</span>
                  </label>
                  <input
                    id="b-brand"
                    className="input"
                    value={data.business.brandName}
                    onChange={(e) => setBusiness("brandName", e.target.value)}
                    placeholder="مثلاً کلینیک آرام"
                    maxLength={200}
                  />
                  {errors.brandName ? <p className="field-error">{errors.brandName}</p> : null}
                </div>
                <div>
                  <label htmlFor="b-field" className="field-label">
                    حوزه فعالیت <span className="text-danger">*</span>
                  </label>
                  <input
                    id="b-field"
                    className="input"
                    value={data.business.field}
                    onChange={(e) => setBusiness("field", e.target.value)}
                    placeholder="مثلاً خدمات درمانی، فروش لوازم خانگی، آموزش"
                    maxLength={200}
                  />
                  {errors.field ? <p className="field-error">{errors.field}</p> : null}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="b-desc" className="field-label">
                    خدمات یا محصولات شما چیست؟
                  </label>
                  <textarea
                    id="b-desc"
                    className="textarea"
                    value={data.business.description}
                    onChange={(e) => setBusiness("description", e.target.value)}
                    placeholder="در چند جمله توضیح دهید چه می‌فروشید یا چه خدمتی ارائه می‌دهید."
                    maxLength={3000}
                  />
                </div>
                <div>
                  <label htmlFor="b-aud" className="field-label">
                    مخاطبان اصلی
                  </label>
                  <input
                    id="b-aud"
                    className="input"
                    value={data.business.audience}
                    onChange={(e) => setBusiness("audience", e.target.value)}
                    placeholder="مثلاً خانواده‌ها در تهران، مدیران شرکت‌های کوچک"
                    maxLength={3000}
                  />
                </div>
                <div>
                  <label htmlFor="b-market" className="field-label">
                    بازار هدف
                  </label>
                  <input
                    id="b-market"
                    className="input"
                    value={data.business.market}
                    onChange={(e) => setBusiness("market", e.target.value)}
                    placeholder="مثلاً شهر و استان شما یا کل ایران"
                    maxLength={200}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="b-comp" className="field-label">
                    رقبا یا برندهای مرجع
                  </label>
                  <textarea
                    id="b-comp"
                    className="textarea !min-h-[88px]"
                    value={data.business.competitors}
                    onChange={(e) => setBusiness("competitors", e.target.value)}
                    placeholder="نام چند رقیب یا سایتی که می‌شناسید (اختیاری)"
                    maxLength={3000}
                  />
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
                <div className="flex flex-col gap-6">
                  <div>
                    <p className="field-label">سبک طراحی</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {styles.map((s) => {
                        const active = data.style.styleId === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              const next = getStyle(s.id);
                              setStyle({
                                styleId: next.id,
                                paletteId: next.paletteId,
                                fontId: next.fontId,
                                motionId: next.motionId,
                                radiusOverride: null,
                                densityOverride: null,
                              });
                            }}
                            className={`choice !p-3.5 ${active ? "is-active" : ""}`}
                          >
                            <span className="choice-title !text-[14px]">{s.name}</span>
                            <span className="choice-note">{s.note}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="field-label">پالت رنگ</p>
                    <div className="flex flex-wrap gap-2">
                      {palettes.map((p) => {
                        const active = data.style.paletteId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            aria-pressed={active}
                            title={p.name}
                            onClick={() => setStyle({ paletteId: p.id })}
                            className={`flex h-10 items-center gap-2 rounded-[8px] border px-3 text-[12.5px] transition-colors ${
                              active
                                ? "border-accent bg-accent/12 text-body"
                                : "border-[rgba(238,242,247,0.14)] bg-ink-800 text-muted hover:border-[rgba(238,242,247,0.4)]"
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-black/10"
                              style={{ background: p.accent }}
                              aria-hidden="true"
                            />
                            {p.name}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        aria-pressed={data.style.paletteId === CUSTOM_PALETTE_ID}
                        title="رنگ دلخواه خودتان"
                        onClick={() => {
                          const base = data.style.customPalette ?? {
                            bg: currentPalette.bg,
                            surface: currentPalette.surface,
                            text: currentPalette.text,
                            accent: currentPalette.accent,
                          };
                          setStyle({ paletteId: CUSTOM_PALETTE_ID, customPalette: base });
                        }}
                        className={`flex h-10 items-center gap-2 rounded-[8px] border px-3 text-[12.5px] transition-colors ${
                          data.style.paletteId === CUSTOM_PALETTE_ID
                            ? "border-accent bg-accent/12 text-body"
                            : "border-[rgba(238,242,247,0.14)] bg-ink-800 text-muted hover:border-[rgba(238,242,247,0.4)]"
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-black/10"
                          style={{
                            background: `conic-gradient(${
                              (data.style.customPalette ?? currentPalette).bg
                            } 0 50%, ${
                              (data.style.customPalette ?? currentPalette).accent
                            } 50% 75%, ${
                              (data.style.customPalette ?? currentPalette).text
                            } 75% 100%)`,
                          }}
                          aria-hidden="true"
                        />
                        رنگ دلخواه
                      </button>
                    </div>
                    {data.style.paletteId === CUSTOM_PALETTE_ID && data.style.customPalette ? (
                      <div className="mt-3 grid grid-cols-2 gap-3 rounded-[10px] border border-[rgba(238,242,247,0.12)] bg-ink-900 p-3 sm:grid-cols-4">
                        {(
                          [
                            ["bg", "پس‌زمینه"],
                            ["surface", "سطح کارت‌ها"],
                            ["text", "متن"],
                            ["accent", "رنگ تاکید"],
                          ] as const
                        ).map(([key, label]) => (
                          <label key={key} className="flex items-center gap-2 text-[12px] text-muted">
                            <input
                              type="color"
                              value={data.style.customPalette?.[key] ?? "#000000"}
                              onChange={(e) =>
                                setStyle({
                                  customPalette: {
                                    ...(data.style.customPalette ?? buildCustomPalette({
                                      bg: "#0b1016",
                                      surface: "#121b25",
                                      text: "#eef2f7",
                                      accent: "#5b95ff",
                                    })),
                                    [key]: e.target.value,
                                  },
                                })
                              }
                              className="h-9 w-9 cursor-pointer rounded-[7px] border border-[rgba(238,242,247,0.2)] bg-transparent p-0.5"
                              aria-label={label}
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="o-font" className="field-label">
                        تایپوگرافی
                      </label>
                      <select
                        id="o-font"
                        className="select"
                        value={data.style.fontId}
                        onChange={(e) => setStyle({ fontId: e.target.value })}
                      >
                        {fonts.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name} — {f.note}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="o-motion" className="field-label">
                        حالت حرکت
                      </label>
                      <select
                        id="o-motion"
                        className="select"
                        value={data.style.motionId}
                        onChange={(e) => setStyle({ motionId: e.target.value })}
                      >
                        {motions.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} — {m.note}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="o-radius" className="field-label">
                        گردی گوشه‌ها
                      </label>
                      <select
                        id="o-radius"
                        className="select"
                        value={data.style.radiusOverride ?? ""}
                        onChange={(e) =>
                          setStyle({
                            radiusOverride: e.target.value === "" ? null : Number(e.target.value),
                          })
                        }
                      >
                        <option value="">پیش‌فرض سبک ({currentStyle.radius} پیکسل)</option>
                        {[0, 2, 4, 6, 8, 10, 12, 16, 20, 24].map((r) => (
                          <option key={r} value={r}>
                            {r} پیکسل
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="o-density" className="field-label">
                        تراکم چیدمان
                      </label>
                      <select
                        id="o-density"
                        className="select"
                        value={data.style.densityOverride ?? ""}
                        onChange={(e) =>
                          setStyle({
                            densityOverride:
                              e.target.value === ""
                                ? null
                                : (e.target.value as OrderData["style"]["densityOverride"]),
                          })
                        }
                      >
                        <option value="">پیش‌فرض سبک</option>
                        <option value="airy">باز و سخاوتمند</option>
                        <option value="regular">متعادل</option>
                        <option value="compact">جمع‌وجور</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="o-colors" className="field-label">
                      چه رنگ‌هایی را دوست دارید؟
                    </label>
                    <input
                      id="o-colors"
                      className="input"
                      value={data.style.customColors}
                      onChange={(e) => setStyle({ customColors: e.target.value })}
                      placeholder="مثلاً سبز جنگلی، کرم و کمی مسی"
                      maxLength={300}
                    />
                    <p className="field-hint">
                      اگر رنگ خاصی در ذهن دارید همین‌جا بنویسید. لازم نیست اسم کد رنگ بدانید؛
                      توصیف ساده کافی است.
                    </p>
                  </div>

                  <div>
                    <p className="field-label">جزئیات هنری</p>
                    <div className="flex flex-wrap gap-2">
                      {artisticDetailOptions.map((d) => {
                        const active = data.style.artisticDetails.includes(d.id);
                        return (
                          <button
                            key={d.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setStyle({
                                artisticDetails: active
                                  ? data.style.artisticDetails.filter((x) => x !== d.id)
                                  : [...data.style.artisticDetails, d.id],
                              })
                            }
                            className={`h-10 rounded-[8px] border px-3.5 text-[13px] transition-colors ${
                              active
                                ? "border-accent bg-accent/12 font-medium text-accent"
                                : "border-[rgba(238,242,247,0.14)] bg-ink-800 text-muted hover:border-[rgba(238,242,247,0.4)] hover:text-body"
                            }`}
                          >
                            {d.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-3">
                      <label htmlFor="o-art" className="field-label">
                        توضیح هنری
                      </label>
                      <textarea
                        id="o-art"
                        className="textarea !min-h-[88px]"
                        value={data.style.artisticNote}
                        onChange={(e) => setStyle({ artisticNote: e.target.value })}
                        placeholder="مثلاً دوست دارم عکس‌ها بزرگ باشند و تیترها دست‌نویس به نظر برسند."
                        maxLength={1200}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
                    <span className="text-muted">انتخاب فعلی:</span>
                    <span className="font-medium">{currentStyle.name}</span> ·{" "}
                    <span className="font-medium">{currentPalette.name}</span> ·{" "}
                    <span className="font-medium">{currentFont.name}</span> ·{" "}
                    <span className="font-medium">{currentMotion.name}</span>
                  </div>
                  <div>
                    <Link href="/studio" className="link-underline">
                      مشاهده کامل در استودیوی طراحی
                      <ArrowLeft size={15} strokeWidth={1.5} />
                    </Link>
                    <p className="field-hint">
                      در استودیو می‌توانید پیش‌نمایش را بین دسکتاپ و موبایل هم عوض کنید.
                    </p>
                  </div>
                </div>

                <div className="rounded-[12px] border border-[rgba(238,242,247,0.12)] bg-ink-900 p-3 lg:sticky lg:top-[92px]">
                  <p className="text-[12px] text-muted">پیش‌نمایش زنده</p>
                  <div className="mt-2 overflow-hidden rounded-[10px] border border-[rgba(238,242,247,0.12)]">
                    <StudioPreview
                      styleId={data.style.styleId}
                      paletteId={data.style.paletteId}
                      fontId={data.style.fontId}
                      motionId={data.style.motionId}
                      customPalette={data.style.customPalette}
                      radiusOverride={data.style.radiusOverride ?? undefined}
                      densityOverride={data.style.densityOverride ?? undefined}
                      device="desktop"
                      brandName={data.business.brandName.trim() || "برند شما"}
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {step === 4 ? (
              <div className="flex flex-col gap-5">
                <div>
                  <p className="field-label">
                    صفحات پیشنهادی {typeDef ? `برای «${typeDef.label}»` : ""}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedPages.map((p) => {
                      const active = data.pages.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            update({ pages: toggleList(data.pages, p) });
                            setErrors({});
                          }}
                          className={`flex h-10 items-center gap-2 rounded-[8px] border px-3.5 text-[13.5px] transition-colors ${
                            active
                              ? "border-accent bg-accent/12 font-medium text-accent"
                              : "border-[rgba(238,242,247,0.14)] bg-ink-800 text-muted hover:border-[rgba(238,242,247,0.4)] hover:text-body"
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-[4px] border ${
                              active ? "border-accent bg-accent text-ink-950" : "border-[rgba(238,242,247,0.25)]"
                            }`}
                            aria-hidden="true"
                          >
                            {active ? <Check size={11} strokeWidth={2.5} /> : null}
                          </span>
                          {p}
                        </button>
                      );
                    })}
                  </div>
                  {data.pages.length ? (
                    <p className="field-hint">
                      {formatNumberFa(data.pages.length)} صفحه انتخاب شده است.
                    </p>
                  ) : null}
                  {errors.pages ? <p className="field-error">{errors.pages}</p> : null}
                </div>

                <div>
                  <p className="field-label">صفحه اختصاصی</p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      className="input"
                      value={customPage}
                      onChange={(e) => setCustomPage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomPage();
                        }
                      }}
                      placeholder="مثلاً صفحه تعرفه‌ها یا رزرو نوبت"
                      maxLength={120}
                      aria-label="نام صفحه اختصاصی"
                    />
                    <button type="button" className="btn btn-accent shrink-0" onClick={addCustomPage}>
                      <Plus size={17} strokeWidth={1.5} />
                      افزودن صفحه
                    </button>
                  </div>
                  {data.customPages.length ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {data.customPages.map((p) => (
                        <li
                          key={p}
                          className="flex h-9 items-center gap-2 rounded-[7px] border border-accent/30 bg-accent/12 ps-3 pe-2 text-[13px] text-body"
                        >
                          {p}
                          <button
                            type="button"
                            aria-label={`حذف ${p}`}
                            onClick={() =>
                              update({ customPages: data.customPages.filter((x) => x !== p) })
                            }
                            className="text-muted hover:text-danger"
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            ) : null}

            {step === 5 ? (
              <div className="flex flex-col gap-5">
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {featureOptions.map((f) => {
                    const active = data.features.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => update({ features: toggleList(data.features, f.id) })}
                        className={`choice !p-3.5 ${active ? "is-active" : ""}`}
                      >
                        <span className="flex w-full items-center justify-between gap-2">
                          <span className="choice-title !text-[14px]">{f.label}</span>
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-[4px] border ${
                              active ? "border-accent bg-accent text-ink-950" : "border-[rgba(238,242,247,0.25)]"
                            }`}
                            aria-hidden="true"
                          >
                            {active ? <Check size={11} strokeWidth={2.5} /> : null}
                          </span>
                        </span>
                        <span className="choice-note">{f.note}</span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <p className="field-label">امکان اختصاصی دیگر</p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      className="input"
                      value={customFeature}
                      onChange={(e) => setCustomFeature(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomFeature();
                        }
                      }}
                      placeholder="مثلاً محاسبه‌گر قیمت یا سیستم رزرو نوبت"
                      maxLength={200}
                      aria-label="امکان اختصاصی"
                    />
                    <button type="button" className="btn btn-accent shrink-0" onClick={addCustomFeature}>
                      <Plus size={17} strokeWidth={1.5} />
                      افزودن
                    </button>
                  </div>
                  {data.customFeatures.length ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {data.customFeatures.map((f) => (
                        <li
                          key={f}
                          className="flex h-9 items-center gap-2 rounded-[7px] border border-accent/30 bg-accent/12 ps-3 pe-2 text-[13px] text-body"
                        >
                          {f}
                          <button
                            type="button"
                            aria-label={`حذف ${f}`}
                            onClick={() =>
                              update({
                                customFeatures: data.customFeatures.filter((x) => x !== f),
                              })
                            }
                            className="text-muted hover:text-danger"
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <p className="field-hint">
                  اگر امکانی را نمی‌خواهید، این مرحله را بدون انتخاب ادامه دهید.
                </p>
              </div>
            ) : null}

            {step === 6 ? (
              <div className="flex flex-col gap-6">
                <div>
                  <p className="field-label">کدام محتوا را از قبل آماده دارید؟</p>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {(
                      [
                        ["hasLogo", "لوگو"],
                        ["hasImages", "تصاویر"],
                        ["hasTexts", "متن‌ها"],
                        ["hasPortfolio", "نمونه‌کار"],
                        ["hasVideo", "ویدئو"],
                        ["hasReferences", "فایل‌های مرجع"],
                      ] as const
                    ).map(([key, label]) => {
                      const active = data.content[key];
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setContent({ [key]: !active })}
                          className={`flex h-12 items-center justify-between rounded-[9px] border px-4 text-[14px] transition-colors ${
                            active
                              ? "border-accent bg-accent/12 font-medium text-accent"
                              : "border-[rgba(238,242,247,0.14)] bg-ink-800 text-muted hover:border-[rgba(238,242,247,0.4)] hover:text-body"
                          }`}
                        >
                          {label}
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-[4px] border ${
                              active ? "border-accent bg-accent text-ink-950" : "border-[rgba(238,242,247,0.25)]"
                            }`}
                            aria-hidden="true"
                          >
                            {active ? <Check size={11} strokeWidth={2.5} /> : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="c-notes" className="field-label">
                    توضیح درباره محتوا
                  </label>
                  <textarea
                    id="c-notes"
                    className="textarea"
                    value={data.content.notes}
                    onChange={(e) => setContent({ notes: e.target.value })}
                    placeholder="مثلاً: لوگو دارم اما متن‌ها هنوز آماده نیست؛ عکس محصولات را می‌فرستم."
                    maxLength={3000}
                  />
                </div>

                <div>
                  <p className="field-label">بارگذاری فایل (اختیاری)</p>
                  <label
                    htmlFor="order-files"
                    className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-[rgba(238,242,247,0.24)] bg-ink-800 px-4 py-7 text-center transition-colors hover:border-accent"
                  >
                    <Upload size={22} strokeWidth={1.5} className="text-accent" />
                    <span className="text-[14px] font-medium">
                      {uploading ? "در حال بارگذاری…" : "فایل‌ها را انتخاب کنید"}
                    </span>
                    <span className="text-[12px] text-muted">
                      لوگو، تصاویر، سند یا فایل فشرده · هر فایل حداکثر ۸ مگابایت · حداکثر{" "}
                      {formatNumberFa(MAX_FILES)} فایل
                    </span>
                    <input
                      id="order-files"
                      type="file"
                      multiple
                      className="sr-only"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.csv"
                      disabled={uploading}
                      onChange={(e) => {
                        void handleFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {uploadError ? <p className="field-error">{uploadError}</p> : null}
                  {files.length ? (
                    <ul className="mt-3 flex flex-col gap-2">
                      {files.map((f) => (
                        <li
                          key={f.id}
                          className="flex items-center justify-between gap-3 rounded-[8px] border border-[rgba(238,242,247,0.12)] bg-ink-800 px-3.5 py-2.5 text-[13px]"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Paperclip size={15} strokeWidth={1.5} className="flex-none text-muted" />
                            <span className="truncate">{f.name}</span>
                          </span>
                          <span className="flex flex-none items-center gap-3">
                            <span className="text-[11.5px] text-muted">{formatBytes(f.size)}</span>
                            <button
                              type="button"
                              aria-label={`حذف ${f.name}`}
                              className="text-muted hover:text-danger"
                              onClick={() => setFiles((prev) => prev.filter((x) => x.id !== f.id))}
                            >
                              <Trash2 size={15} strokeWidth={1.5} />
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <p className="field-hint">
                    فایل‌ها فقط برای مدیر سایت قابل مشاهده‌اند و پس از حذف از پیش‌نویس، در سفارش ثبت
                    نمی‌شوند.
                  </p>
                </div>
              </div>
            ) : null}

            {step === 7 ? (
              <div className="flex flex-col gap-6">
                {[
                  {
                    key: "domain" as const,
                    label: "دامنه سایت",
                    hint: "نشانی مثل yourbrand.com که در مرورگر دیده می‌شود.",
                  },
                  {
                    key: "hosting" as const,
                    label: "سرور یا هاست",
                    hint: "محلی که فایل‌های سایت روی آن اجرا می‌شود.",
                  },
                  {
                    key: "email" as const,
                    label: "ایمیل سازمانی",
                    hint: "نشانی رسمی مثل info@yourbrand.com (اختیاری).",
                  },
                ].map((item) => (
                  <div key={item.key}>
                    <p className="field-label">{item.label}</p>
                    <div
                      role="radiogroup"
                      aria-label={item.label}
                      className="grid gap-2 sm:grid-cols-3"
                    >
                      {infrastructureOptions.map((o) => {
                        const active = data.infrastructure[item.key] === o.id;
                        return (
                          <button
                            key={o.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setInfrastructure({ [item.key]: o.id })}
                            className={`choice !p-3.5 ${active ? "is-active" : ""}`}
                          >
                            <span className="choice-title !text-[14px]">{o.label}</span>
                            <span className="choice-note">{o.note}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="field-hint">{item.hint}</p>
                    {errors[item.key] ? <p className="field-error">{errors[item.key]}</p> : null}
                  </div>
                ))}

                {needsPurchase ? (
                  <div className="flex items-start gap-2 rounded-[10px] border border-clay/30 bg-clay-soft/60 px-4 py-3 text-[13px] leading-[1.9] text-body">
                    <CircleAlert size={16} strokeWidth={1.5} className="mt-1 flex-none text-clay" />
                    <span>
                      خرید دامنه، سرور و ایمیل سازمانی هزینه جدا دارد و در برآورد پروژه حساب
                      نمی‌شود. این مبلغ پیش از خرید جداگانه اعلام می‌شود.
                    </span>
                  </div>
                ) : null}

                <div>
                  <label htmlFor="i-notes" className="field-label">
                    توضیح زیرساخت
                  </label>
                  <textarea
                    id="i-notes"
                    className="textarea"
                    value={data.infrastructure.notes}
                    onChange={(e) => setInfrastructure({ notes: e.target.value })}
                    placeholder="مثلاً دامنه را از قبل دارم و فقط باید به سایت جدید وصل شود."
                    maxLength={1000}
                  />
                </div>
              </div>
            ) : null}

            {step === 8 ? (
              <div className="flex flex-col gap-4">
                {data.references.map((ref, i) => (
                  <div
                    key={i}
                    className="grid gap-3 rounded-[10px] border border-[rgba(238,242,247,0.1)] bg-ink-800 p-3.5 sm:grid-cols-[1fr_1.2fr_auto]"
                  >
                    <div>
                      <label htmlFor={`ref-url-${i}`} className="field-label">
                        نشانی سایت
                      </label>
                      <input
                        id={`ref-url-${i}`}
                        className="input"
                        dir="ltr"
                        value={ref.url}
                        onChange={(e) => {
                          const next = data.references.map((r, idx) =>
                            idx === i ? { ...r, url: e.target.value } : r,
                          );
                          update({ references: next });
                        }}
                        placeholder="https://example.com"
                        maxLength={500}
                      />
                    </div>
                    <div>
                      <label htmlFor={`ref-note-${i}`} className="field-label">
                        چه چیزی را دوست دارید؟
                      </label>
                      <input
                        id={`ref-note-${i}`}
                        className="input"
                        value={ref.note}
                        onChange={(e) => {
                          const next = data.references.map((r, idx) =>
                            idx === i ? { ...r, note: e.target.value } : r,
                          );
                          update({ references: next });
                        }}
                        placeholder="مثلاً سادگی صفحه اول یا رنگ‌بندی"
                        maxLength={600}
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        aria-label="حذف نمونه"
                        className="btn btn-ghost btn-sm !h-[46px] !w-[46px] !p-0 text-muted hover:text-danger"
                        disabled={data.references.length === 1}
                        onClick={() =>
                          update({ references: data.references.filter((_, idx) => idx !== i) })
                        }
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
                {errors.references ? <p className="field-error">{errors.references}</p> : null}
                {data.references.length < 5 ? (
                  <button
                    type="button"
                    className="btn btn-outline-light btn-sm self-start"
                    onClick={() =>
                      update({ references: [...data.references, { url: "", note: "" }] })
                    }
                  >
                    <Plus size={16} strokeWidth={1.5} />
                    افزودن نمونه دیگر
                  </button>
                ) : null}
                <p className="field-hint">
                  این مرحله اختیاری است؛ اگر نمونه‌ای ندارید بدون وارد کردن نشانی ادامه دهید.
                </p>
              </div>
            ) : null}

            {step === 9 ? (
              <div className="flex flex-col gap-6">
                <div>
                  <p className="field-label">محدوده بودجه</p>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {budgets.map((b) => {
                      const active = data.budget === b.label;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            update({ budget: b.label });
                            setErrors((e) => ({ ...e, budget: "" }));
                          }}
                          className={`flex h-12 items-center rounded-[9px] border px-4 text-[14px] transition-colors ${
                            active
                              ? "border-accent bg-accent/12 font-medium text-accent"
                              : "border-[rgba(238,242,247,0.14)] bg-ink-800 text-body hover:border-[rgba(238,242,247,0.4)]"
                          }`}
                        >
                          {b.label}
                        </button>
                      );
                    })}
                  </div>
                  {errors.budget ? <p className="field-error">{errors.budget}</p> : null}
                </div>
                <div>
                  <p className="field-label">زمان‌بندی مورد انتظار</p>
                  <div className="flex flex-wrap gap-2">
                    {timelines.map((t) => {
                      const active = data.timeline === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            update({ timeline: t });
                            setErrors((e) => ({ ...e, timeline: "" }));
                          }}
                          className={`h-11 rounded-[9px] border px-4 text-[13.5px] transition-colors ${
                            active
                              ? "border-accent bg-accent/12 font-medium text-accent"
                              : "border-[rgba(238,242,247,0.14)] bg-ink-800 text-body hover:border-[rgba(238,242,247,0.4)]"
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                  {errors.timeline ? <p className="field-error">{errors.timeline}</p> : null}
                </div>
                <p className="field-hint">
                  این اعداد راهنمای شروع گفت‌وگو هستند و پس از بررسی محدوده کار، دقیق‌تر می‌شوند.
                </p>
              </div>
            ) : null}

            {step === 10 ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="field-label">
                    نام و نام خانوادگی <span className="text-danger">*</span>
                  </label>
                  <input
                    id="c-name"
                    className="input"
                    value={data.contact.name}
                    onChange={(e) => setContact("name", e.target.value)}
                    autoComplete="name"
                    maxLength={100}
                  />
                  {errors.name ? <p className="field-error">{errors.name}</p> : null}
                </div>
                <div>
                  <label htmlFor="c-email" className="field-label">
                    ایمیل{" "}
                    {data.contact.preferred === "ایمیل" ? (
                      <span className="text-danger">*</span>
                    ) : (
                      <span className="text-[11.5px] font-normal text-muted">(اختیاری)</span>
                    )}
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    dir="ltr"
                    className="input text-start"
                    value={data.contact.email}
                    onChange={(e) => setContact("email", e.target.value)}
                    autoComplete="email"
                    maxLength={200}
                  />
                  {errors.email ? <p className="field-error">{errors.email}</p> : null}
                </div>
                <div>
                  <label htmlFor="c-phone" className="field-label">
                    شماره تماس{" "}
                    {data.contact.preferred && data.contact.preferred !== "ایمیل" ? (
                      <span className="text-danger">*</span>
                    ) : (
                      <span className="text-[11.5px] font-normal text-muted">(اختیاری)</span>
                    )}
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    dir="ltr"
                    className="input text-start"
                    value={data.contact.phone}
                    onChange={(e) => setContact("phone", toEnDigits(e.target.value))}
                    autoComplete="tel"
                    placeholder="09xxxxxxxxx"
                    maxLength={30}
                  />
                  {errors.phone ? <p className="field-error">{errors.phone}</p> : null}
                </div>
                <div>
                  <label htmlFor="c-pref" className="field-label">
                    روش ارتباط ترجیحی <span className="text-danger">*</span>
                  </label>
                  <select
                    id="c-pref"
                    className="select"
                    value={data.contact.preferred}
                    onChange={(e) => setContact("preferred", e.target.value)}
                  >
                    <option value="">انتخاب کنید</option>
                    {preferredMethods.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  {errors.preferred ? <p className="field-error">{errors.preferred}</p> : null}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="c-note" className="field-label">
                    توضیح نهایی
                  </label>
                  <textarea
                    id="c-note"
                    className="textarea"
                    value={data.contact.note}
                    onChange={(e) => setContact("note", e.target.value)}
                    placeholder="هر نکته‌ای که فکر می‌کنید برای شروع کار لازم است."
                    maxLength={3000}
                  />
                </div>
              </div>
            ) : null}

            {step === 11 ? (
              <div className="flex flex-col gap-5">
                {Object.keys(errors).length ? (
                  <div className="flex items-start gap-2 rounded-[10px] border border-danger/30 bg-danger/5 px-4 py-3 text-[13px] text-danger">
                    <CircleAlert size={16} strokeWidth={1.5} className="mt-1 flex-none" />
                    <span>
                      {stepErrorCount > 0
                        ? `${formatNumberFa(stepErrorCount)} مورد نیاز به اصلاح دارد.`
                        : "لطفاً خطاهای مشخص‌شده را بررسی کنید."}
                    </span>
                  </div>
                ) : null}

                <SummaryRow label="نوع پروژه" onEdit={() => goTo(0)}>
                  {typeDef?.label ?? "—"}
                  {data.service ? (
                    <span className="mt-1 block text-muted">خدمت درخواستی: {data.service}</span>
                  ) : null}
                </SummaryRow>
                <SummaryRow label="هدف پروژه" onEdit={() => goTo(1)}>
                  {goalDef?.label ?? "—"}
                </SummaryRow>
                <SummaryRow label="کسب‌وکار" onEdit={() => goTo(2)}>
                  <span className="block">{data.business.brandName || "—"}</span>
                  <span className="block text-muted">{data.business.field}</span>
                  {data.business.description ? (
                    <span className="mt-1 block text-muted">{data.business.description}</span>
                  ) : null}
                </SummaryRow>
                <SummaryRow label="سبک و ظاهر" onEdit={() => goTo(3)}>
                  <span className="flex flex-wrap items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ background: currentPalette.accent }}
                      aria-hidden="true"
                    />
                    {currentStyle.name} · {currentPalette.name} · {currentFont.name} ·{" "}
                    {currentMotion.name}
                  </span>
                  {data.style.customColors || data.style.artisticDetails.length || data.style.artisticNote ? (
                    <span className="mt-1.5 block text-muted">
                      {data.style.customColors ? `رنگ‌های دلخواه: ${data.style.customColors}` : null}
                      {data.style.artisticDetails.length ? (
                        <span className="block">
                          جزئیات هنری:{" "}
                          {artisticDetailOptions
                            .filter((d) => data.style.artisticDetails.includes(d.id))
                            .map((d) => d.label)
                            .join("، ")}
                        </span>
                      ) : null}
                      {data.style.artisticNote ? (
                        <span className="block">{data.style.artisticNote}</span>
                      ) : null}
                    </span>
                  ) : null}
                </SummaryRow>
                <SummaryRow label="صفحات" onEdit={() => goTo(4)}>
                  {[...data.pages, ...data.customPages].length
                    ? [...data.pages, ...data.customPages].join("، ")
                    : "—"}
                </SummaryRow>
                <SummaryRow label="امکانات" onEdit={() => goTo(5)}>
                  {[...data.features, ...data.customFeatures].length
                    ? [...data.features, ...data.customFeatures].join("، ")
                    : "بدون امکانات خاص"}
                </SummaryRow>
                <SummaryRow label="محتوا" onEdit={() => goTo(6)}>
                  {[
                    data.content.hasLogo && "لوگو",
                    data.content.hasImages && "تصاویر",
                    data.content.hasTexts && "متن‌ها",
                    data.content.hasPortfolio && "نمونه‌کار",
                    data.content.hasVideo && "ویدئو",
                    data.content.hasReferences && "فایل‌های مرجع",
                  ]
                    .filter(Boolean)
                    .join("، ") || "محتوا هنوز آماده نیست"}
                  {files.length ? (
                    <span className="mt-1 block text-muted">
                      {formatNumberFa(files.length)} فایل پیوست:{" "}
                      {files.map((f) => f.name).join("، ")}
                    </span>
                  ) : null}
                </SummaryRow>
                <SummaryRow label="زیرساخت و دامنه" onEdit={() => goTo(7)}>
                  {[
                    `دامنه: ${infrastructureLabel(data.infrastructure.domain)}`,
                    `سرور: ${infrastructureLabel(data.infrastructure.hosting)}`,
                    data.infrastructure.email
                      ? `ایمیل سازمانی: ${infrastructureLabel(data.infrastructure.email)}`
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  {data.infrastructure.notes ? (
                    <span className="mt-1 block text-muted">{data.infrastructure.notes}</span>
                  ) : null}
                  {needsPurchase ? (
                    <span className="mt-1 block text-clay">
                      خرید دامنه یا سرور هزینه جدا دارد.
                    </span>
                  ) : null}
                </SummaryRow>
                <SummaryRow label="نمونه‌های مرجع" onEdit={() => goTo(8)}>
                  {data.references.filter((r) => r.url || r.note).length
                    ? data.references
                        .filter((r) => r.url || r.note)
                        .map((r, i) => (
                          <span key={i} className="block">
                            <span className="break-url" dir="ltr">
                              {r.url}
                            </span>
                            {r.note ? <span className="block text-muted">{r.note}</span> : null}
                          </span>
                        ))
                    : "—"}
                </SummaryRow>
                <SummaryRow label="بودجه و زمان" onEdit={() => goTo(9)}>
                  {data.budget || "—"} · {data.timeline || "—"}
                </SummaryRow>
                <SummaryRow label="اطلاعات تماس" onEdit={() => goTo(10)}>
                  <span className="block">{data.contact.name}</span>
                  <span className="block text-muted" dir="ltr">
                    {data.contact.email}
                  </span>
                  {data.contact.phone ? (
                    <span className="block text-muted" dir="ltr">
                      {data.contact.phone}
                    </span>
                  ) : null}
                  <span className="mt-1 block text-muted">
                    روش ارتباط ترجیحی: {data.contact.preferred || "—"}
                  </span>
                  {data.contact.note ? (
                    <span className="mt-1 block text-muted">{data.contact.note}</span>
                  ) : null}
                </SummaryRow>

                {submitError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-[10px] border border-danger/30 bg-danger/5 px-4 py-3 text-[13px] text-danger"
                  >
                    <CircleAlert size={16} strokeWidth={1.5} className="mt-1 flex-none" />
                    <span>{submitError}</span>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {/* Footer nav */}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[rgba(238,242,247,0.1)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            className="btn btn-ghost self-start"
            onClick={prev}
            disabled={step === 0}
          >
            <ArrowRight size={17} strokeWidth={1.5} />
            مرحله قبل
          </button>

          {step < steps.length - 1 ? (
            <button type="button" className="btn btn-accent" onClick={next}>
              مرحله بعد
              <ArrowLeft size={17} strokeWidth={1.5} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-accent"
              onClick={submitOrder}
              disabled={submitting}
            >
              {submitting ? "در حال ثبت سفارش…" : "تأیید و ثبت سفارش"}
              {!submitting ? <Check size={18} strokeWidth={1.8} /> : null}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function infrastructureLabel(value: OrderData["infrastructure"]["domain"]): string {
  return infrastructureOptions.find((o) => o.id === value)?.label ?? "ثبت نشده";
}

function SummaryRow({
  label,
  children,
  onEdit,
}: {
  label: string;
  children: React.ReactNode;
  onEdit: () => void;
}) {
  return (
    <div className="grid gap-2 border-b border-[rgba(238,242,247,0.08)] pb-4 last:border-0 last:pb-0 sm:grid-cols-[150px_minmax(0,1fr)_auto] sm:gap-4">
      <span className="text-[13px] font-medium text-muted">{label}</span>
      <div className="text-[13.5px] leading-[1.9] text-body">{children}</div>
      <button
        type="button"
        onClick={onEdit}
        className="self-start text-[12.5px] font-medium text-accent hover:underline"
      >
        ویرایش
      </button>
    </div>
  );
}
