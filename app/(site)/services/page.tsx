import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import Reveal from "@/components/site/Reveal";
import ServiceIcon from "@/components/site/ServiceIcon";
import { listPublicServices } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";
import { toFaDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "خدمات",
  description:
    "خدمات سید حسین شفائی: طراحی وب‌سایت اختصاصی، لندینگ پیج، وب‌سایت شرکتی و شخصی، وب‌اپلیکیشن و داشبورد، بک‌اند و API و بهینه‌سازی وب‌سایت.",
  path: "/services",
});

export default function ServicesPage() {
  const services = listPublicServices();

  return (
    <>
      <PageHero
        index="۰۴"
        label="خدمات"
        title="خدماتی روشن، با خروجی مشخص"
      />

      <section className="section-tight">
        <div className="container-page">
          {services.length ? (
            <div className="flex flex-col">
              {services.map((service, i) => (
                <Reveal key={service.id}>
                  <article
                    id={service.slug}
                    className="scroll-mt-[100px] grid gap-7 border-t border-[rgba(238,242,247,0.12)] py-10 last:border-b lg:grid-cols-[0.95fr_1.05fr] lg:gap-12"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[rgba(238,242,247,0.12)] bg-ink-850 text-accent">
                          <ServiceIcon name={service.icon} size={22} />
                        </span>
                        <span className="mono-index text-muted">
                          {toFaDigits(String(i + 1).padStart(2, "0"))} — خدمت
                        </span>
                      </div>
                      <h2 className="display display-md mt-4">{service.title}</h2>
                      <p className="mt-3 max-w-[46ch] text-[15px] leading-[1.95] text-muted">
                        {service.summary}
                      </p>
                      <Link
                        href={`/start?service=${encodeURIComponent(service.title)}`}
                        className="btn btn-accent mt-6"
                      >
                        ثبت درخواست برای این خدمت
                        <ArrowLeft size={16} strokeWidth={1.5} />
                      </Link>
                    </div>

                    <div className="rounded-[14px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-5 sm:p-6">
                      <dl className="grid gap-4 text-[14px] leading-[1.95] sm:grid-cols-2">
                        <div>
                          <dt className="text-[11.5px] text-muted">چه مسئله‌ای را حل می‌کند؟</dt>
                          <dd className="mt-1">{service.problem}</dd>
                        </div>
                        <div>
                          <dt className="text-[11.5px] text-muted">مناسب چه کسی است؟</dt>
                          <dd className="mt-1">{service.audience}</dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-[11.5px] text-muted">چه خروجی‌ای دریافت می‌کنید؟</dt>
                          <dd className="mt-1">{service.deliverable}</dd>
                        </div>
                      </dl>
                      <div className="mt-5 border-t border-[rgba(238,242,247,0.1)] pt-4">
                        <p className="text-[11.5px] text-muted">مراحل کار</p>
                        <ol className="mt-2.5 grid gap-2 text-[13.5px] sm:grid-cols-2">
                          {service.steps.map((step, idx) => (
                            <li key={`${step}-${idx}`} className="flex items-center gap-2.5">
                              <span className="mono-index flex h-6 w-6 flex-none items-center justify-center rounded-full border border-[rgba(238,242,247,0.14)] bg-ink-800 text-[11px]">
                                {toFaDigits(idx + 1)}
                              </span>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-[14px] border border-dashed border-[rgba(238,242,247,0.2)] bg-ink-850 px-6 py-14 text-center text-muted">
              هنوز خدمتی برای نمایش فعال نشده است.
            </div>
          )}

          <Reveal className="mt-10 rounded-[16px] bg-ink-900 px-6 py-8 text-night sm:px-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="display display-md !text-[23px] text-paper-50">
                  مطمئن نیستید کدام خدمت مناسب شماست؟
                </h2>
                <p className="mt-2 max-w-[520px] text-[14px] leading-[1.95] text-night-muted">
                  سفارش‌ساز را پر کنید؛ بر اساس پاسخ‌ها، محدوده کار و مسیر مناسب را پیشنهاد می‌دهم.
                </p>
              </div>
              <Link href="/start" className="btn btn-light shrink-0">
                شروع سفارش‌ساز
                <ArrowLeft size={16} strokeWidth={1.5} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
