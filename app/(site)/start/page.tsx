import type { Metadata } from "next";
import OrderBuilder from "@/components/site/OrderBuilder";
import PageHero from "@/components/site/PageHero";
import QuickRequestForm from "@/components/site/QuickRequestForm";
import { getSettings } from "@/lib/db";
import {
  CUSTOM_PALETTE_ID,
  fonts,
  getStyle,
  motions,
  palettes,
  styles,
} from "@/lib/design-presets";
import { pageMetadata } from "@/lib/seo";
import type { CustomPaletteChoice } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "شروع پروژه",
  description:
    "سفارش‌ساز تعاملی پروژه: نوع پروژه، هدف، کسب‌وکار، سبک طراحی، صفحات، امکانات، محتوا، بودجه و اطلاعات تماس را در چند مرحله ساده ثبت کنید.",
  path: "/start",
});

type SP = Promise<Record<string, string | string[] | undefined>>;

function first(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

/** Studio passes custom colours as "bg-surface-text-accent" hex values without #. */
function parseCustomPalette(value: string): CustomPaletteChoice | null {
  const parts = value.split("-").map((p) => p.trim().toLowerCase());
  if (parts.length !== 4) return null;
  if (!parts.every((p) => /^[0-9a-f]{6}$/.test(p))) return null;
  const [bg, surface, text, accent] = parts.map((p) => `#${p}`);
  return { bg, surface, text, accent };
}

export default async function StartPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const settings = getSettings();

  const styleParam = first(sp.style);
  const style = styles.some((s) => s.id === styleParam) ? getStyle(styleParam) : getStyle("futuristic");

  const paletteParam = first(sp.palette);
  const customPalette = parseCustomPalette(first(sp.c));
  const paletteId =
    paletteParam === CUSTOM_PALETTE_ID && customPalette
      ? CUSTOM_PALETTE_ID
      : palettes.some((p) => p.id === paletteParam)
        ? paletteParam
        : style.paletteId;

  const fontParam = first(sp.font);
  const fontId = fonts.some((f) => f.id === fontParam) ? fontParam : style.fontId;

  const motionParam = first(sp.motion);
  const motionId = motions.some((m) => m.id === motionParam) ? motionParam : style.motionId;

  const radiusParam = Number(first(sp.radius));
  const radiusOverride =
    Number.isInteger(radiusParam) && radiusParam >= 0 && radiusParam <= 32 ? radiusParam : null;
  const densityParam = first(sp.density);
  const densityOverride =
    densityParam === "airy" || densityParam === "regular" || densityParam === "compact"
      ? densityParam
      : null;

  const service = first(sp.service).slice(0, 150);
  const fromStudio = first(sp.from) === "studio";

  return (
    <>
      <PageHero
        index="۰۷"
        label="Start Your Project"
        title="سفارش‌ساز پروژه؛ ساده، مرحله‌به‌مرحله و با ذخیره خودکار"
      />

      <section className="section-tight">
        <div className="container-page">
          {service ? (
            <div className="mx-auto mb-4 max-w-[960px] rounded-[10px] border border-accent/25 bg-accent-soft px-4 py-3 text-[13px]">
              خدمت انتخاب‌شده: <strong className="font-semibold">{service}</strong>
              <span className="text-muted"> — ادامه دهید تا نیازمندی‌های این خدمت را ثبت کنیم.</span>
            </div>
          ) : null}
          {fromStudio ? (
            <div className="mx-auto mb-4 max-w-[960px] rounded-[10px] border border-accent/25 bg-accent-soft px-4 py-3 text-[13px]">
              سبک انتخاب‌شده در استودیو برای شما ثبت شد. در مرحله «سبک و ظاهر» می‌توانید آن را تغییر
              دهید.
            </div>
          ) : null}

          <div className="mx-auto mb-8 flex max-w-[960px] flex-col gap-6">
            <QuickRequestForm />
            <div className="flex items-center gap-4">
              <span className="h-px flex-1 bg-[rgba(238,242,247,0.12)]" aria-hidden="true" />
              <span className="text-center text-[12.5px] text-muted">
                یا سفارش کامل پروژه را مرحله‌به‌مرحله پر کنید
              </span>
              <span className="h-px flex-1 bg-[rgba(238,242,247,0.12)]" aria-hidden="true" />
            </div>
          </div>

          <OrderBuilder
            budgets={settings.budgets}
            timelines={settings.timelines}
            initial={{
              styleId: style.id,
              paletteId,
              fontId,
              motionId,
              customPalette: paletteId === CUSTOM_PALETTE_ID ? customPalette : null,
              radiusOverride,
              densityOverride,
              fromStudio,
              service,
            }}
          />

        </div>
      </section>
    </>
  );
}
