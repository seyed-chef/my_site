import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import DesignStudio from "@/components/site/DesignStudio";
import PageHero from "@/components/site/PageHero";
import Reveal from "@/components/site/Reveal";
import { pageMetadata } from "@/lib/seo";
import { toFaDigits } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "استودیوی طراحی — Design Your Digital Experience",
  description:
    "سبک، پالت رنگ، تایپوگرافی و حالت حرکت موردعلاقه خود را انتخاب کنید و نتیجه را زنده روی یک وب‌سایت کوچک، در دسکتاپ و موبایل ببینید.",
  path: "/studio",
});

const nextSteps = [
  {
    title: "انتخاب‌ها را در سفارش ثبت کنید",
    body: "با دکمه «استفاده از این سبک در سفارش» انتخاب‌ها به مرحله سبک و ظاهر سفارش‌ساز منتقل می‌شود.",
  },
  {
    title: "باز هم قابل تغییر است",
    body: "اگر بعداً نظرتان عوض شد، در سفارش‌ساز یا پنل مدیریت می‌توانید سبک و پالت را تغییر دهید.",
  },
  {
    title: "پیش‌نمایش، تعهد نیست",
    body: "این استودیو زبان مشترک ما برای شروع گفت‌وگو است؛ طراحی نهایی بر اساس محتوای واقعی شما انجام می‌شود.",
  },
];

export default function StudioPage() {
  return (
    <>
      <PageHero
        index="۰۶"
        label="Design Your Digital Experience"
        title="استودیوی طراحی؛ ظاهر موردعلاقه‌تان را زنده ببینید"
      />

      <section className="section-tight">
        <div className="container-page">
          <DesignStudio />
        </div>
      </section>

      <section className="section-tight border-t border-[rgba(238,242,247,0.1)] bg-ink-850">
        <div className="container-page">
          <h2 className="display display-md">بعد از انتخاب سبک چه می‌شود؟</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {nextSteps.map((s, i) => (
              <Reveal key={s.title} delay={i * 60}>
                <div className="h-full rounded-[14px] border border-[rgba(238,242,247,0.1)] bg-ink-900 p-5">
                  <span className="mono-index text-accent">{toFaDigits(String(i + 1).padStart(2, "0"))}</span>
                  <h3 className="mt-2 text-[16px] font-semibold">{s.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.95] text-muted">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/start" className="btn btn-accent">
              رفتن به سفارش‌ساز پروژه
              <ArrowLeft size={16} strokeWidth={1.5} />
            </Link>
            <Link href="/projects" className="btn btn-outline-light">
              دیدن نمونه‌کارها
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
