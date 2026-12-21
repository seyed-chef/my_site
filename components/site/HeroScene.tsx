"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import StudioPreview from "./StudioPreview";
import { getPalette } from "@/lib/design-presets";

/** A short, curated set keeps the hero palette row on one line. */
const heroPaletteIds = [
  "warm-luxury",
  "midnight-premium",
  "modern-blue",
  "earthy-natural",
  "minimal-mono",
  "vibrant-creative",
  "elegant-neutral",
];
const heroPalettes = heroPaletteIds.map((id) => getPalette(id));

export default function HeroScene() {
  const styleId = "futuristic";
  const [paletteId, setPaletteId] = useState("midnight-premium");
  const fontId = "vazir";
  const motionId = "balanced";

  const activePalette = getPalette(paletteId);

  return (
    <div className="relative">
      {/* Palette switcher = the interactive part of the hero scene */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="text-[12.5px] text-night-muted">پالت پیش‌نمایش:</span>
        <div className="flex items-center gap-1.5" role="group" aria-label="تغییر پالت رنگ پیش‌نمایش">
          {heroPalettes.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPaletteId(p.id)}
              aria-pressed={p.id === paletteId}
              aria-label={`پالت ${p.name}`}
              title={p.name}
              className={`h-7 w-7 rounded-full p-[3px] transition-colors ${
                p.id === paletteId ? "ring-2 ring-accent-bright" : "ring-1 ring-[rgba(238,242,247,0.2)] hover:ring-[rgba(238,242,247,0.5)]"
              }`}
            >
              <span
                className="block h-full w-full rounded-full border border-black/20"
                style={{
                  background: `conic-gradient(${p.bg} 0 50%, ${p.accent} 50% 75%, ${p.text} 75% 100%)`,
                }}
              />
            </button>
          ))}
        </div>
        <span className="mono-index text-night-muted">{activePalette.name}</span>
      </div>

      {/* Browser frame */}
      <div className="relative rounded-[18px] border border-[rgba(238,242,247,0.14)] bg-ink-800 p-2 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-2 px-2 py-2">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-ink-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-500" />
          </span>
          <span className="mx-auto max-w-[240px] truncate rounded-[5px] border border-[rgba(238,242,247,0.1)] bg-ink-900 px-3 py-0.5 text-center text-[11px] text-night-muted" dir="ltr">
            your-brand.ir
          </span>
          <span className="w-10" aria-hidden="true" />
        </div>
        <div className="overflow-hidden rounded-[12px] border border-[rgba(238,242,247,0.08)]">
          <StudioPreview
            styleId={styleId}
            paletteId={paletteId}
            fontId={fontId}
            motionId={motionId}
            device="desktop"
            brandName="برند شما"
          />
        </div>

        {/* Order confirmation card */}
        <div className="absolute -bottom-7 start-[-10px] hidden w-[232px] rounded-[12px] border border-[rgba(238,242,247,0.16)] bg-ink-850 p-3.5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.9)] sm:block">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-accent text-ink-950">
              <Check size={15} strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-paper-50">سفارش جدید ثبت شد</p>
              <p className="mono-index mt-0.5 text-night-muted" dir="ltr">
                SHS-2026-7K3F
              </p>
            </div>
          </div>
          <div className="ticks mt-3 text-night-muted" aria-hidden="true" />
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] text-night-muted">
            <span className="rounded-[5px] border border-[rgba(238,242,247,0.1)] px-2 py-1">وب‌سایت شرکتی</span>
            <span className="rounded-[5px] border border-[rgba(238,242,247,0.1)] px-2 py-1">بریف آماده</span>
          </div>
        </div>

        {/* Brief card */}
        <div className="absolute -top-5 end-[-8px] hidden w-[196px] rounded-[12px] border border-[rgba(238,242,247,0.16)] bg-ink-850 p-3.5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.9)] lg:block">
          <p className="text-[12px] font-semibold text-paper-50">بریف پروژه</p>
          <div className="mt-2.5 space-y-1.5" aria-hidden="true">
            <div className="h-1.5 w-full rounded-full bg-accent-bright/70" />
            <div className="h-1.5 w-[82%] rounded-full bg-[rgba(238,242,247,0.18)]" />
            <div className="h-1.5 w-[64%] rounded-full bg-[rgba(238,242,247,0.18)]" />
            <div className="h-1.5 w-[74%] rounded-full bg-[rgba(238,242,247,0.18)]" />
          </div>
          <p className="mt-3 text-[11px] text-night-muted">موارد نامشخص جدا شده‌اند</p>
        </div>
      </div>

      <div className="ticks mt-12 text-night-muted" aria-hidden="true" />
    </div>
  );
}
