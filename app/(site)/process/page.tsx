import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import Reveal from "@/components/site/Reveal";
import { getSettings } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";
import { toFaDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  path: "/process",
  title: "نحوه کار من",
  description:
    "مسیر همکاری از دریافت نیازمندی‌ها و تحلیل تا طراحی، توسعه، تست، تحویل و پشتیبانی؛ در ۸ گام شفاف.",
});

export default function ProcessPage() {
  const settings = getSettings();
  const needed = [
    "توضیح کوتاه کسب‌وکار، محصول یا خدمت",
    "هدف اصلی سایت و مخاطبانی که برایتان مهم‌اند",
    "فهرست صفحات و امکانات موردنیاز",
    "لوگو، تصاویر و متن‌های موجود (هر چه آماده است)",
    "چند نمونه یا سایت مرجع که حس آن را می‌پسندید",
    "محدوده تقریبی بودجه و زمان مورد انتظار",
  ];

  return (
    <>
      <PageHero
        index="۰۵"
        label="نحوه کار من"
        title="مسیر همکاری، از سفارش تا تحویل در ۸ گام"
      />

      <section className="section-tight">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <ol className="flex flex-col">
            {settings.processSteps.map((step, i) => (
              <Reveal as="li" key={`${step.title}-${i}`} delay={i * 40}>
                <div className="grid gap-3 border-t border-[rgba(238,242,247,0.12)] py-7 last:border-b sm:grid-cols-[88px_minmax(0,1fr)] sm:gap-6">
                  <span className="latin-display text-[34px] leading-none text-paper-400">
                    {toFaDigits(String(i + 1).padStart(2, "0"))}
                  </span>
                  <div>
                    <h2 className="display display-md !text-[21px]">{step.title}</h2>
                    <p className="mt-2 max-w-[62ch] text-[14.5px] leading-[1.95] text-muted">
                      {step.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={100}>
            <aside className="flex flex-col gap-4 lg:sticky lg:top-[92px]">
              <div className="rounded-[14px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-5">
                <h2 className="text-[15.5px] font-semibold">برای شروع چه چیزی لازم است؟</h2>
                <ul className="mt-4 flex flex-col gap-2.5 text-[13.5px] leading-[1.85]">
                  {needed.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-accent/10 text-accent">
                        <Check size={12} strokeWidth={2} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[14px] bg-ink-900 p-5 text-night">
                <h2 className="text-[15.5px] font-semibold text-paper-50">آماده شروع هستید؟</h2>
                <p className="mt-2 text-[13px] leading-[1.9] text-night-muted">
                  سفارش‌ساز در چند دقیقه نیازمندی‌ها را ثبت می‌کند و می‌توانید هر زمان ادامه دهید.
                </p>
                <Link href="/start" className="btn btn-light btn-sm mt-4 w-full">
                  شروع سفارش پروژه
                  <ArrowLeft size={15} strokeWidth={1.5} />
                </Link>
                <Link href="/studio" className="btn btn-outline-light btn-sm mt-2 w-full">
                  انتخاب سبک در استودیو
                </Link>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>
    </>
  );
}
