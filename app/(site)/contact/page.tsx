import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/site/ContactForm";
import PageHero from "@/components/site/PageHero";
import Reveal from "@/components/site/Reveal";
import { getSettings } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";
import { toFaDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "تماس",
  description:
    "تماس با سید حسین شفائی برای همکاری، سفارش پروژه یا پرسش. فرم تماس و مسیر سفارش‌ساز پروژه در دسترس است.",
  path: "/contact",
});

const socialLabels: { key: keyof ReturnType<typeof getSettings>["socials"]; label: string }[] = [
  { key: "github", label: "GitHub" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "instagram", label: "Instagram" },
  { key: "telegram", label: "Telegram" },
  { key: "x", label: "X" },
];

export default function ContactPage() {
  const settings = getSettings();
  const socials = socialLabels.filter(({ key }) => settings.socials[key]);
  const hasDirect = Boolean(settings.contactEmail || settings.phone || settings.location || socials.length);

  return (
    <>
      <PageHero
        index="۰۸"
        label="تماس و ارتباط"
        title="یک گفت‌وگوی روشن، شروع یک پروژه خوب است"
        lead={settings.contactIntro}
      />

      <section className="section-tight">
        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <Reveal>
            <ContactForm />
          </Reveal>

          <Reveal delay={80}>
            <aside className="flex flex-col gap-4 lg:sticky lg:top-[92px]">
              <div className="rounded-[14px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-5">
                <h2 className="text-[15.5px] font-semibold">راه‌های ارتباط مستقیم</h2>
                {hasDirect ? (
                  <ul className="mt-4 flex flex-col gap-3.5 text-[13.5px]">
                    {settings.contactEmail ? (
                      <li className="flex items-start gap-3">
                        <Mail size={17} strokeWidth={1.5} className="mt-1 flex-none text-accent" />
                        <div>
                          <p className="text-[11.5px] text-muted">ایمیل</p>
                          <a
                            href={`mailto:${settings.contactEmail}`}
                            className="break-url font-medium text-body hover:text-accent"
                            dir="ltr"
                          >
                            {settings.contactEmail}
                          </a>
                        </div>
                      </li>
                    ) : null}
                    {settings.phone ? (
                      <li className="flex items-start gap-3">
                        <Phone size={17} strokeWidth={1.5} className="mt-1 flex-none text-accent" />
                        <div>
                          <p className="text-[11.5px] text-muted">تلفن</p>
                          <a
                            href={`tel:${settings.phone}`}
                            className="font-medium text-body hover:text-accent"
                            dir="ltr"
                          >
                            {toFaDigits(settings.phone)}
                          </a>
                        </div>
                      </li>
                    ) : null}
                    {settings.location ? (
                      <li className="flex items-start gap-3">
                        <MapPin size={17} strokeWidth={1.5} className="mt-1 flex-none text-accent" />
                        <div>
                          <p className="text-[11.5px] text-muted">موقعیت</p>
                          <p className="font-medium text-body">{settings.location}</p>
                        </div>
                      </li>
                    ) : null}
                    {socials.length ? (
                      <li>
                        <p className="text-[11.5px] text-muted">شبکه‌های اجتماعی</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {socials.map(({ key, label }) => (
                            <a
                              key={key}
                              href={settings.socials[key]}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="tag !h-8 !px-3 !text-[12.5px] transition-colors hover:border-[rgba(238,242,247,0.4)] hover:text-body"
                              dir="ltr"
                            >
                              {label}
                            </a>
                          ))}
                        </div>
                      </li>
                    ) : null}
                  </ul>
                ) : (
                  <p className="mt-3 text-[13px] leading-[1.95] text-muted">
                    ایمیل، شماره تماس یا شبکه اجتماعی مستقیم هنوز ثبت نشده است. از فرم تماس یا
                    سفارش‌ساز پروژه استفاده کنید تا پیام شما در پنل مدیریت ثبت شود.
                  </p>
                )}
              </div>

              <div className="rounded-[14px] bg-ink-900 p-5 text-night">
                <h2 className="text-[15.5px] font-semibold text-paper-50">سفارش پروژه</h2>
                <p className="mt-2 text-[13px] leading-[1.9] text-night-muted">
                  نوع پروژه، سبک، صفحات و امکانات را در چند مرحله ساده انتخاب کنید.
                </p>
                <Link href="/start" className="btn btn-light btn-sm mt-4 w-full">
                  رفتن به سفارش‌ساز
                  <ArrowLeft size={15} strokeWidth={1.5} />
                </Link>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>
    </>
  );
}
