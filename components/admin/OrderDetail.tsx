"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FileText,
  Paperclip,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import {
  getFont,
  getMotion,
  resolvePalette,
  getStyle,
} from "@/lib/design-presets";
import { orderStatusLabels } from "@/lib/seed";
import type {
  OrderFileRecord,
  OrderPromptRecord,
  OrderRecord,
  OrderStatus,
} from "@/lib/types";
import { formatBytes, formatDateFa } from "@/lib/utils";

type Props = {
  order: OrderRecord;
  files: OrderFileRecord[];
  prompts: OrderPromptRecord[];
};

const statuses: OrderStatus[] = ["new", "reviewing", "approved", "in_progress", "done", "archived"];

const infrastructureLabels: Record<string, string> = {
  have: "دارد و آماده است",
  need: "ندارد؛ خرید لازم است (هزینه جدا)",
  unknown: "نامشخص",
  "": "ثبت نشده",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11.5px] text-muted">{label}</dt>
      <dd className="mt-1 text-[13.5px] leading-[1.9] text-body">{children || "—"}</dd>
    </div>
  );
}

export default function OrderDetail({ order, files, prompts: initialPrompts }: Props) {
  const router = useRouter();
  const d = order.data;
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [notes, setNotes] = useState(order.notes);
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderMsg, setOrderMsg] = useState("");
  const [orderError, setOrderError] = useState("");

  const [prompts, setPrompts] = useState<OrderPromptRecord[]>(initialPrompts);
  const [activeId, setActiveId] = useState<number | null>(initialPrompts[0]?.id ?? null);
  const [draft, setDraft] = useState<string>(initialPrompts[0]?.content ?? "");
  const [generating, setGenerating] = useState(false);
  const [savingPrompt, setSavingPrompt] = useState(false);
  const [promptMsg, setPromptMsg] = useState("");
  const [promptError, setPromptError] = useState("");
  const [copied, setCopied] = useState(false);

  const activePrompt = useMemo(
    () => prompts.find((p) => p.id === activeId) ?? null,
    [prompts, activeId],
  );
  const style = getStyle(d.style.styleId);
  const palette = resolvePalette(d.style.paletteId, d.style.customPalette);
  const font = getFont(d.style.fontId);
  const motion = getMotion(d.style.motionId);

  const allPages = [...d.pages, ...d.customPages];
  const allFeatures = [...d.features, ...d.customFeatures];
  const contentLabels = [
    d.content.hasLogo && "لوگو",
    d.content.hasImages && "تصاویر",
    d.content.hasTexts && "متن‌ها",
    d.content.hasPortfolio && "نمونه‌کار",
    d.content.hasVideo && "ویدئو",
    d.content.hasReferences && "فایل‌های مرجع",
  ].filter(Boolean) as string[];
  const references = d.references.filter((r) => r.url || r.note);

  async function saveOrder() {
    setSavingOrder(true);
    setOrderMsg("");
    setOrderError("");
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) setOrderError(json.error || "ذخیره انجام نشد");
      else {
        setOrderMsg("تغییرات سفارش ذخیره شد");
        router.refresh();
      }
    } catch {
      setOrderError("ارتباط با سرور برقرار نشد");
    } finally {
      setSavingOrder(false);
    }
  }

  async function deleteOrder() {
    if (!window.confirm(`سفارش ${order.id} و فایل‌های پیوست آن حذف شود؟ این کار قابل بازگشت نیست.`)) return;
    const res = await fetch(`/api/orders/${order.id}`, { method: "DELETE" });
    if (res.ok) {
      router.replace("/admin/orders");
      router.refresh();
    } else {
      setOrderError("حذف سفارش انجام نشد");
    }
  }

  async function generatePrompt() {
    setGenerating(true);
    setPromptMsg("");
    setPromptError("");
    try {
      const res = await fetch(`/api/orders/${order.id}/prompt`, { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setPromptError(json.error || "تولید بریف انجام نشد");
      } else {
        setPrompts(json.prompts);
        setActiveId(json.prompt.id);
        setDraft(json.prompt.content);
        setPromptMsg(`نسخه ${json.prompt.version} ساخته شد`);
      }
    } catch {
      setPromptError("ارتباط با سرور برقرار نشد");
    } finally {
      setGenerating(false);
    }
  }

  async function savePrompt() {
    if (!activePrompt) return;
    setSavingPrompt(true);
    setPromptMsg("");
    setPromptError("");
    try {
      const res = await fetch(`/api/orders/${order.id}/prompt`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promptId: activePrompt.id, content: draft }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setPromptError(json.error || "ذخیره بریف انجام نشد");
      } else {
        setPrompts(json.prompts);
        setPromptMsg("ویرایش بریف ذخیره شد");
      }
    } catch {
      setPromptError("ارتباط با سرور برقرار نشد");
    } finally {
      setSavingPrompt(false);
    }
  }

  async function copyPrompt() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setPromptError("کپی خودکار ممکن نشد. متن را دستی انتخاب و کپی کنید.");
    }
  }

  function downloadPrompt() {
    if (!draft) return;
    const blob = new Blob([draft], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${order.id}-project-brief-v${activePrompt?.version ?? 0}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function selectVersion(id: number) {
    setActiveId(id);
    const p = prompts.find((x) => x.id === id);
    setDraft(p?.content ?? "");
    setPromptMsg("");
    setPromptError("");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-[12.5px] text-muted hover:text-body"
          >
            <ArrowRight size={14} strokeWidth={1.5} />
            همه سفارش‌ها
          </Link>
          <h1 className="mono-index mt-3 text-[22px] font-medium text-body" dir="ltr">
            {order.id}
          </h1>
          <p className="mt-1 text-[12.5px] text-muted">
            ثبت‌شده در {formatDateFa(order.createdAt)} · آخرین به‌روزرسانی {formatDateFa(order.updatedAt)}
          </p>
        </div>
        <span className="tag !h-8 !px-3 !text-[13px]">
          {orderStatusLabels[order.status] ?? order.status}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Order details */}
        <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5 sm:p-6">
          <h2 className="text-[15px] font-semibold">اطلاعات سفارش</h2>
          <dl className="mt-4 grid gap-5 sm:grid-cols-2">
            <Field label="نوع پروژه">{d.projectType}</Field>
            <Field label="هدف پروژه">{d.goal}</Field>
            {d.service ? (
              <div className="sm:col-span-2">
                <Field label="خدمت درخواستی">{d.service}</Field>
              </div>
            ) : null}
            <Field label="نام برند">{d.business.brandName}</Field>
            <Field label="حوزه فعالیت">{d.business.field}</Field>
            <div className="sm:col-span-2">
              <Field label="توضیح کسب‌وکار">{d.business.description}</Field>
            </div>
            <Field label="مخاطبان">{d.business.audience}</Field>
            <Field label="بازار هدف">{d.business.market}</Field>
            <div className="sm:col-span-2">
              <Field label="رقبا">{d.business.competitors}</Field>
            </div>

            <div className="sm:col-span-2">
              <dt className="text-[11.5px] text-muted">سبک و ظاهر</dt>
              <dd className="mt-2 flex flex-wrap items-center gap-2 rounded-[10px] border border-[rgba(20,26,33,0.1)] bg-white p-3 text-[13px]">
                <span
                  className="h-5 w-5 rounded-[5px] border border-black/10"
                  style={{ background: palette.bg }}
                  aria-hidden="true"
                />
                <span
                  className="h-5 w-5 rounded-[5px] border border-black/10"
                  style={{ background: palette.accent }}
                  aria-hidden="true"
                />
                <span
                  className="h-5 w-5 rounded-[5px] border border-black/10"
                  style={{ background: palette.text }}
                  aria-hidden="true"
                />
                {style.name} · {palette.name} · {font.name} · {motion.name}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <Field label="رنگ‌ها و جزئیات هنری">
                {d.style.customColors ? `رنگ‌های مورد علاقه: ${d.style.customColors}` : "—"}
                {d.style.artisticDetails.length ? (
                  <span className="mt-1 block">
                    جزئیات هنری: {d.style.artisticDetails.join("، ")}
                  </span>
                ) : null}
                {d.style.artisticNote ? (
                  <span className="mt-1 block text-muted">{d.style.artisticNote}</span>
                ) : null}
              </Field>
            </div>

            <Field label="دامنه">{infrastructureLabels[d.infrastructure.domain]}</Field>
            <Field label="سرور یا هاست">{infrastructureLabels[d.infrastructure.hosting]}</Field>
            <Field label="ایمیل سازمانی">{infrastructureLabels[d.infrastructure.email]}</Field>
            <Field label="توضیح زیرساخت">{d.infrastructure.notes}</Field>

            <Field label="صفحات">{allPages.length ? allPages.join("، ") : "—"}</Field>
            <Field label="امکانات">{allFeatures.length ? allFeatures.join("، ") : "—"}</Field>
            <Field label="محتوای موجود">{contentLabels.length ? contentLabels.join("، ") : "—"}</Field>
            <Field label="توضیح محتوا">{d.content.notes}</Field>

            <div className="sm:col-span-2">
              <dt className="text-[11.5px] text-muted">نمونه‌های مرجع</dt>
              <dd className="mt-1 text-[13.5px] leading-[1.9]">
                {references.length ? (
                  <ul className="flex flex-col gap-1.5">
                    {references.map((r, i) => (
                      <li key={i}>
                        <span className="break-url" dir="ltr">
                          {r.url}
                        </span>
                        {r.note ? <span className="block text-muted">{r.note}</span> : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  "—"
                )}
              </dd>
            </div>

            <Field label="بودجه">{d.budget}</Field>
            <Field label="زمان‌بندی">{d.timeline}</Field>
            <Field label="نام مشتری">{d.contact.name}</Field>
            <Field label="روش ارتباط ترجیحی">{d.contact.preferred}</Field>
            <Field label="ایمیل">
              <a href={`mailto:${d.contact.email}`} className="text-accent hover:underline" dir="ltr">
                {d.contact.email}
              </a>
            </Field>
            <Field label="شماره تماس">
              {d.contact.phone ? (
                <a href={`tel:${d.contact.phone}`} dir="ltr" className="hover:text-accent">
                  {d.contact.phone}
                </a>
              ) : (
                "—"
              )}
            </Field>
            <div className="sm:col-span-2">
              <Field label="توضیح نهایی مشتری">{d.contact.note}</Field>
            </div>
          </dl>
        </section>

        {/* Management column */}
        <div className="flex flex-col gap-4">
          <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
            <h2 className="text-[15px] font-semibold">وضعیت و یادداشت خصوصی</h2>
            <div className="mt-4">
              <label htmlFor="order-status" className="field-label">
                وضعیت سفارش
              </label>
              <select
                id="order-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {orderStatusLabels[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-4">
              <label htmlFor="order-notes" className="field-label">
                یادداشت خصوصی (فقط مدیر می‌بیند)
              </label>
              <textarea
                id="order-notes"
                className="textarea !min-h-[130px]"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="نکته‌های پیگیری، توافق‌ها یا محدوده کار"
                maxLength={5000}
              />
            </div>
            {orderError ? <p className="field-error">{orderError}</p> : null}
            {orderMsg ? (
              <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-ok">
                <Check size={14} strokeWidth={2} />
                {orderMsg}
              </p>
            ) : null}
            <button
              type="button"
              className="btn btn-dark mt-4 w-full"
              onClick={saveOrder}
              disabled={savingOrder}
            >
              <Save size={16} strokeWidth={1.5} />
              {savingOrder ? "در حال ذخیره…" : "ذخیره تغییرات"}
            </button>
          </section>

          <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5">
            <h2 className="text-[15px] font-semibold">فایل‌های پیوست</h2>
            {files.length ? (
              <ul className="mt-3 flex flex-col gap-2">
                {files.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-[rgba(20,26,33,0.1)] bg-white px-3 py-2.5 text-[13px]"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Paperclip size={15} strokeWidth={1.5} className="flex-none text-muted" />
                      <span className="truncate">{f.originalName}</span>
                    </span>
                    <span className="flex flex-none items-center gap-2">
                      <span className="text-[11px] text-muted">{formatBytes(f.size)}</span>
                      <a
                        href={`/api/admin/files/${f.id}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[rgba(20,26,33,0.14)] text-body hover:border-accent hover:text-accent"
                        aria-label={`دانلود ${f.originalName}`}
                      >
                        <Download size={15} strokeWidth={1.5} />
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] text-muted">فایلی پیوست نشده است.</p>
            )}
          </section>

          <section className="rounded-[14px] border border-danger/25 bg-paper-50 p-5">
            <h2 className="text-[15px] font-semibold">حذف سفارش</h2>
            <p className="mt-1.5 text-[12.5px] leading-[1.9] text-muted">
              سفارش و فایل‌های پیوست آن برای همیشه حذف می‌شوند.
            </p>
            <button type="button" className="btn btn-danger btn-sm mt-3" onClick={deleteOrder}>
              <Trash2 size={15} strokeWidth={1.5} />
              حذف سفارش
            </button>
          </section>
        </div>
      </div>

      {/* Prompt builder */}
      <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-[15.5px] font-semibold">
              <FileText size={18} strokeWidth={1.5} className="text-accent" />
              Generate Project Master Prompt
            </h2>
            <p className="mt-1 max-w-[640px] text-[12.5px] leading-[1.9] text-muted">
              بریف اختصاصی این سفارش از روی پاسخ‌های واقعی مشتری ساخته می‌شود. اطلاعات قطعی،
              پیشنهادهای فنی و موارد نامشخص در بخش‌های جدا نوشته می‌شوند و هیچ اطلاعاتی حدس زده
              نمی‌شود.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-accent btn-sm"
            onClick={generatePrompt}
            disabled={generating}
          >
            <RefreshCw size={15} strokeWidth={1.5} />
            {generating ? "در حال تولید…" : prompts.length ? "تولید نسخه جدید" : "تولید بریف"}
          </button>
        </div>

        {promptError ? (
          <p role="alert" className="mt-4 rounded-[8px] border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-[13px] text-danger">
            {promptError}
          </p>
        ) : null}
        {promptMsg ? (
          <p className="mt-4 flex items-center gap-1.5 text-[12.5px] text-ok">
            <Check size={14} strokeWidth={2} />
            {promptMsg}
          </p>
        ) : null}

        {prompts.length ? (
          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="prompt-version" className="text-[12.5px] text-muted">
                  نسخه
                </label>
                <select
                  id="prompt-version"
                  className="select !h-9 !w-auto !text-[13px]"
                  value={activeId ?? ""}
                  onChange={(e) => selectVersion(Number(e.target.value))}
                >
                  {prompts.map((p) => (
                    <option key={p.id} value={p.id}>
                      نسخه {p.version} — {formatDateFa(p.createdAt)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-outline-dark btn-sm" onClick={copyPrompt}>
                  {copied ? <Check size={15} strokeWidth={1.5} /> : <Copy size={15} strokeWidth={1.5} />}
                  {copied ? "کپی شد" : "کپی متن"}
                </button>
                <button type="button" className="btn btn-outline-dark btn-sm" onClick={downloadPrompt}>
                  <Download size={15} strokeWidth={1.5} />
                  دانلود Markdown
                </button>
                <button
                  type="button"
                  className="btn btn-dark btn-sm"
                  onClick={savePrompt}
                  disabled={savingPrompt || !activePrompt || draft === activePrompt.content}
                >
                  <Save size={15} strokeWidth={1.5} />
                  {savingPrompt ? "در حال ذخیره…" : "ذخیره ویرایش"}
                </button>
              </div>
            </div>
            <textarea
              className="textarea mt-3 !min-h-[460px] !font-sans !text-[13px] !leading-[2]"
              dir="rtl"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="متن بریف پروژه"
              spellCheck={false}
            />
            <p className="field-hint">
              این متن قابل ویرایش است. برای ساختن نسخه جدید بر اساس داده فعلی سفارش، روی «تولید نسخه
              جدید» بزنید؛ نسخه‌های قبلی حفظ می‌شوند.
            </p>
          </div>
        ) : (
          <div className="mt-5 rounded-[10px] border border-dashed border-[rgba(20,26,33,0.2)] bg-white px-5 py-8 text-center">
            <p className="text-[13.5px] font-medium">هنوز بریفی برای این سفارش ساخته نشده است</p>
            <p className="mt-1.5 text-[12.5px] text-muted">
              روی «تولید بریف» بزنید تا نسخه اول از روی اطلاعات سفارش ساخته شود.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
