"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, Monitor, RotateCcw, Smartphone } from "lucide-react";
import StudioPreview from "./StudioPreview";
import {
  CUSTOM_PALETTE_ID,
  buildCustomPalette,
  fonts,
  getFont,
  getMotion,
  getStyle,
  motions,
  paletteFamilies,
  palettes,
  readableOn,
  resolvePalette,
  styleFamilies,
  styles,
} from "@/lib/design-presets";
import type { StyleFamily } from "@/lib/design-presets";
import type { CustomPaletteChoice } from "@/lib/types";

type Density = "airy" | "regular" | "compact";

type Props = {
  initial?: {
    styleId?: string;
    paletteId?: string;
    fontId?: string;
    motionId?: string;
    customPalette?: CustomPaletteChoice | null;
    radius?: number;
    density?: Density;
  };
  compact?: boolean;
};

const densityOptions: { id: Density; label: string }[] = [
  { id: "airy", label: "باز و سخاوتمند" },
  { id: "regular", label: "متعادل" },
  { id: "compact", label: "جمع‌وجور" },
];

function cleanHex(hex: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toLowerCase() : fallback;
}

export default function DesignStudio({ initial, compact = false }: Props) {
  const baseStyle = getStyle(initial?.styleId ?? "futuristic");
  const [styleId, setStyleId] = useState(baseStyle.id);
  const [paletteId, setPaletteId] = useState(
    (initial?.paletteId === CUSTOM_PALETTE_ID && initial.customPalette) ||
      (initial?.paletteId && palettes.some((p) => p.id === initial.paletteId))
      ? (initial.paletteId as string)
      : baseStyle.paletteId,
  );
  const [fontId, setFontId] = useState(
    initial?.fontId && fonts.some((f) => f.id === initial.fontId)
      ? initial.fontId
      : baseStyle.fontId,
  );
  const [motionId, setMotionId] = useState(
    initial?.motionId && motions.some((m) => m.id === initial.motionId)
      ? initial.motionId
      : baseStyle.motionId,
  );
  const [radius, setRadius] = useState(initial?.radius ?? baseStyle.radius);
  const [density, setDensity] = useState<Density>(initial?.density ?? baseStyle.density);
  const [brandName, setBrandName] = useState("");
  const [headline, setHeadline] = useState("");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [styleFamily, setStyleFamily] = useState<"all" | StyleFamily>("all");
  const [paletteTone, setPaletteTone] = useState<"all" | "dark" | "light">("all");

  const seedPalette = resolvePalette(
    initial?.paletteId && palettes.some((p) => p.id === initial.paletteId)
      ? initial.paletteId
      : baseStyle.paletteId,
  );
  const [customPalette, setCustomPalette] = useState<CustomPaletteChoice>(() => ({
    bg: cleanHex(initial?.customPalette?.bg ?? "", seedPalette.bg),
    surface: cleanHex(initial?.customPalette?.surface ?? "", seedPalette.surface),
    text: cleanHex(initial?.customPalette?.text ?? "", seedPalette.text),
    accent: cleanHex(initial?.customPalette?.accent ?? "", seedPalette.accent),
  }));

  const currentStyle = getStyle(styleId);
  const currentPalette =
    paletteId === CUSTOM_PALETTE_ID ? buildCustomPalette(customPalette) : resolvePalette(paletteId);
  const currentFont = getFont(fontId);
  const currentMotion = getMotion(motionId);

  const visibleStyles = useMemo(
    () => (styleFamily === "all" ? styles : styles.filter((s) => s.family === styleFamily)),
    [styleFamily],
  );
  const visiblePalettes = useMemo(
    () =>
      paletteTone === "all"
        ? palettes
        : palettes.filter((p) =>
            paletteTone === "light" ? readableOn(p.bg) === "#0b1015" : readableOn(p.bg) !== "#0b1015",
          ),
    [paletteTone],
  );

  function pickStyle(id: string) {
    const next = getStyle(id);
    setStyleId(next.id);
    setPaletteId(next.paletteId);
    setFontId(next.fontId);
    setMotionId(next.motionId);
    setRadius(next.radius);
    setDensity(next.density);
  }

  function pickCustomColor(key: keyof CustomPaletteChoice, value: string) {
    setCustomPalette((prev) => ({ ...prev, [key]: value }));
    setPaletteId(CUSTOM_PALETTE_ID);
  }

  function usePaletteColors() {
    setCustomPalette({
      bg: currentPalette.bg,
      surface: currentPalette.surface,
      text: currentPalette.text,
      accent: currentPalette.accent,
    });
    setPaletteId(CUSTOM_PALETTE_ID);
  }

  const params = new URLSearchParams({
    style: styleId,
    palette: paletteId,
    font: fontId,
    motion: motionId,
    radius: String(radius),
    density,
    from: "studio",
  });
  if (paletteId === CUSTOM_PALETTE_ID) {
    params.set(
      "c",
      [customPalette.bg, customPalette.surface, customPalette.text, customPalette.accent]
        .map((hex) => hex.replace("#", ""))
        .join("-"),
    );
  }
  const orderHref = `/start?${params.toString()}`;

  const customColorFields: { key: keyof CustomPaletteChoice; label: string }[] = [
    { key: "bg", label: "پس‌زمینه" },
    { key: "surface", label: "سطح کارت‌ها" },
    { key: "text", label: "متن" },
    { key: "accent", label: "رنگ تاکید" },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:items-start">
      {/* Controls */}
      <div className="flex flex-col gap-8">
        <section aria-labelledby="studio-style-title">
          <div className="flex items-baseline justify-between gap-4">
            <h3 id="studio-style-title" className="text-[15px] font-semibold">
              ۱. سبک طراحی
            </h3>
            <span className="mono-index text-muted">{currentStyle.name}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="فیلتر دسته سبک">
            {styleFamilies.map((f) => {
              const active = styleFamily === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStyleFamily(f.id)}
                  className={`h-8 rounded-full border px-3 text-[12px] transition-colors ${
                    active
                      ? "border-accent bg-accent/12 font-medium text-accent"
                      : "border-[rgba(238,242,247,0.14)] bg-ink-850 text-muted hover:border-[rgba(238,242,247,0.4)] hover:text-body"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {visibleStyles.map((s) => {
              const active = s.id === styleId;
              const p = resolvePalette(s.paletteId);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => pickStyle(s.id)}
                  aria-pressed={active}
                  className={`choice !p-3.5 ${active ? "is-active" : ""}`}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="choice-title !text-[14px]">{s.name}</span>
                    <span className="flex gap-1" aria-hidden="true">
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ background: p.bg }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ background: p.accent }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ background: p.text }}
                      />
                    </span>
                  </span>
                  <span className="choice-note">{s.note}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="studio-palette-title">
          <div className="flex items-baseline justify-between gap-4">
            <h3 id="studio-palette-title" className="text-[15px] font-semibold">
              ۲. پالت رنگ
            </h3>
            <span className="mono-index text-muted">{currentPalette.name}</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="فیلتر تیرگی پالت">
              {paletteFamilies.map((f) => {
                const active = paletteTone === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPaletteTone(f.id)}
                    className={`h-8 rounded-full border px-3 text-[12px] transition-colors ${
                      active
                        ? "border-accent bg-accent/12 font-medium text-accent"
                        : "border-[rgba(238,242,247,0.14)] bg-ink-850 text-muted hover:border-[rgba(238,242,247,0.4)] hover:text-body"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
            <span className="mono-index text-muted">{visiblePalettes.length} رنگ</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
            {visiblePalettes.map((p) => {
              const active = p.id === paletteId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPaletteId(p.id)}
                  aria-pressed={active}
                  title={p.note}
                  className={`choice !p-3 ${active ? "is-active" : ""}`}
                >
                  <span className="flex items-center gap-1.5" aria-hidden="true">
                    <span
                      className="h-5 w-5 rounded-[5px] border border-black/10"
                      style={{ background: p.bg }}
                    />
                    <span
                      className="h-5 w-5 rounded-[5px] border border-black/10"
                      style={{ background: p.accent }}
                    />
                    <span
                      className="h-5 w-5 rounded-[5px] border border-black/10"
                      style={{ background: p.surface }}
                    />
                    <span
                      className="h-5 w-5 rounded-[5px] border border-black/10"
                      style={{ background: p.text }}
                    />
                  </span>
                  <span className="choice-title !text-[13px]">{p.name}</span>
                </button>
              );
            })}
          </div>
          <p className="field-hint">{currentPalette.note}</p>

          {/* Custom colour picker */}
          <div
            className={`mt-3 rounded-[12px] border p-4 transition-colors ${
              paletteId === CUSTOM_PALETTE_ID
                ? "border-accent/60 bg-accent/8"
                : "border-[rgba(238,242,247,0.12)] bg-ink-850"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[13.5px] font-medium">رنگ دلخواه خودتان</p>
                <p className="mt-0.5 text-[11.5px] text-muted">
                  هر رنگی که مشتری بخواهد: پس‌زمینه، سطح، متن و رنگ تاکید را دقیق انتخاب کنید.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {paletteId === CUSTOM_PALETTE_ID ? (
                  <span className="tag !border-accent/50 !text-accent">فعال</span>
                ) : (
                  <button type="button" className="btn btn-outline-light btn-sm" onClick={usePaletteColors}>
                    <RotateCcw size={14} strokeWidth={1.5} />
                    شخصی‌سازی این پالت
                  </button>
                )}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {customColorFields.map((field) => (
                <label key={field.key} className="flex items-center gap-2 text-[12px] text-muted">
                  <input
                    type="color"
                    value={customPalette[field.key]}
                    onChange={(e) => pickCustomColor(field.key, e.target.value)}
                    className="h-9 w-9 cursor-pointer rounded-[7px] border border-[rgba(238,242,247,0.2)] bg-transparent p-0.5"
                    aria-label={field.label}
                  />
                  <span className="flex flex-col leading-tight">
                    {field.label}
                    <span className="mono-index text-[10px] text-night-muted" dir="ltr">
                      {customPalette[field.key]}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="studio-font-title">
          <div className="flex items-baseline justify-between gap-4">
            <h3 id="studio-font-title" className="text-[15px] font-semibold">
              ۳. تایپوگرافی
            </h3>
            <span className="mono-index text-muted">{currentFont.name}</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {fonts.map((f) => {
              const active = f.id === fontId;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFontId(f.id)}
                  aria-pressed={active}
                  className={`choice !p-3.5 ${active ? "is-active" : ""}`}
                >
                  <span
                    className="text-[18px] leading-tight"
                    style={{ fontFamily: f.stack, fontWeight: f.headingWeight }}
                  >
                    طراحی خوب دیده می‌شود
                  </span>
                  <span className="choice-note">
                    <span className="font-medium text-body">{f.name}</span> — {f.note}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="studio-motion-title">
          <div className="flex items-baseline justify-between gap-4">
            <h3 id="studio-motion-title" className="text-[15px] font-semibold">
              ۴. حالت حرکت
            </h3>
            <span className="mono-index text-muted">{currentMotion.name}</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {motions.map((m) => {
              const active = m.id === motionId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMotionId(m.id)}
                  aria-pressed={active}
                  className={`choice !p-3 ${active ? "is-active" : ""}`}
                >
                  <span className="choice-title !text-[14px]">{m.name}</span>
                  <span className="choice-note !text-[12px]">{m.note}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="studio-custom-title">
          <div className="flex items-baseline justify-between gap-4">
            <h3 id="studio-custom-title" className="text-[15px] font-semibold">
              ۵. شخصی‌سازی جزئیات
            </h3>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="studio-brand" className="field-label">
                نام برند در پیش‌نمایش
              </label>
              <input
                id="studio-brand"
                className="input"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="برند شما"
                maxLength={40}
              />
            </div>
            <div>
              <label htmlFor="studio-headline" className="field-label">
                تیتر اصلی پیش‌نمایش
              </label>
              <input
                id="studio-headline"
                className="input"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder={currentStyle.headline}
                maxLength={120}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="studio-radius" className="field-label">
                گردی گوشه‌ها: <span className="num">{radius}</span> پیکسل
              </label>
              <input
                id="studio-radius"
                type="range"
                min={0}
                max={24}
                step={1}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[var(--color-accent)]"
              />
            </div>
            <div className="sm:col-span-2">
              <span className="field-label">تراکم چیدمان</span>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="تراکم چیدمان">
                {densityOptions.map((d) => {
                  const active = density === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDensity(d.id)}
                      className={`h-10 rounded-[8px] border px-2 text-[12.5px] transition-colors ${
                        active
                          ? "border-accent bg-accent/12 font-medium text-accent"
                          : "border-[rgba(238,242,247,0.14)] bg-ink-850 text-muted hover:border-[rgba(238,242,247,0.4)] hover:text-body"
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {!compact ? (
          <section className="panel p-5" aria-labelledby="studio-summary-title">
            <h3 id="studio-summary-title" className="text-[15px] font-semibold">
              خلاصه انتخاب‌های شما
            </h3>
            <dl className="mt-4 divide-y divide-[rgba(238,242,247,0.1)] text-[13.5px]">
              {[
                ["سبک", currentStyle.name],
                ["پالت رنگ", currentPalette.name],
                ["تایپوگرافی", currentFont.name],
                ["حالت حرکت", currentMotion.name],
                ["گردی گوشه‌ها", `${radius} پیکسل`],
                [
                  "تراکم چیدمان",
                  densityOptions.find((d) => d.id === density)?.label ?? density,
                ],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium text-body">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href={orderHref} className="btn btn-accent mt-5 w-full">
              <Check size={18} strokeWidth={1.5} />
              استفاده از این سبک در سفارش پروژه
            </Link>
            <p className="field-hint">
              انتخاب‌ها در مرحله «سبک و ظاهر» سفارش‌ساز ثبت می‌شوند و قابل تغییرند.
            </p>
          </section>
        ) : null}
      </div>

      {/* Live preview */}
      <div className="lg:sticky lg:top-[92px]">
        <div className="flex items-center justify-between gap-4">
          <div className="eyebrow">
            <span className="status-dot" aria-hidden="true" />
            پیش‌نمایش زنده
          </div>
          <div className="inline-flex rounded-[8px] border border-[rgba(238,242,247,0.14)] bg-ink-850 p-1" role="group" aria-label="اندازه پیش‌نمایش">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              aria-pressed={device === "desktop"}
              className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] px-3 text-[12.5px] transition-colors ${
                device === "desktop" ? "bg-ink-700 text-paper-50" : "text-muted hover:text-body"
              }`}
            >
              <Monitor size={15} strokeWidth={1.5} />
              دسکتاپ
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              aria-pressed={device === "mobile"}
              className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] px-3 text-[12.5px] transition-colors ${
                device === "mobile" ? "bg-ink-700 text-paper-50" : "text-muted hover:text-body"
              }`}
            >
              <Smartphone size={15} strokeWidth={1.5} />
              موبایل
            </button>
          </div>
        </div>

        <div className="mt-3 overflow-hidden rounded-[16px] border border-[rgba(238,242,247,0.12)] bg-ink-850">
          <div className="flex items-center gap-2 border-b border-[rgba(238,242,247,0.1)] px-4 py-2.5">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-ink-600" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink-600" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink-600" />
            </span>
            <span className="mx-auto max-w-[280px] truncate rounded-[5px] border border-[rgba(238,242,247,0.1)] bg-ink-900 px-3 py-0.5 text-center text-[11px] text-muted" dir="ltr">
              preview — your-brand.ir
            </span>
            <span className="w-12" aria-hidden="true" />
          </div>
          <div className="dot-grid-light p-3 sm:p-5">
            <div
              className={`mx-auto transition-[max-width] duration-300 ease-[var(--ease)] ${
                device === "mobile" ? "max-w-[330px]" : "max-w-full"
              }`}
            >
              <div
                className={`overflow-hidden rounded-[12px] ${
                  device === "mobile"
                    ? "border-[6px] border-ink-500 bg-ink-900 shadow-[0_18px_40px_-22px_rgba(0,0,0,0.55)]"
                    : "border border-[rgba(238,242,247,0.12)] shadow-[0_18px_40px_-26px_rgba(11,16,22,0.35)]"
                }`}
              >
                <StudioPreview
                  styleId={styleId}
                  paletteId={paletteId}
                  fontId={fontId}
                  motionId={motionId}
                  device={device}
                  customPalette={paletteId === CUSTOM_PALETTE_ID ? customPalette : null}
                  radiusOverride={radius}
                  densityOverride={density}
                  brandName={brandName.trim() || "برند شما"}
                  headline={headline}
                />
              </div>
            </div>
          </div>
        </div>
        <p className="field-hint">
          این یک وب‌سایت کوچک واقعی است: هدر، منو، Hero، دکمه‌ها، کارت‌ها و فوتر با انتخاب‌های شما تغییر می‌کنند.
        </p>
      </div>
    </div>
  );
}
