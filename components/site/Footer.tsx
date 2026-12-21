import Link from "next/link";
import type { Service, SiteSettings } from "@/lib/types";
import { toFaDigits } from "@/lib/utils";

const siteLinks = [
  { href: "/projects", label: "نمونه‌کارها" },
  { href: "/skills", label: "مهارت‌ها" },
  { href: "/services", label: "خدمات" },
  { href: "/process", label: "مسیر همکاری" },
  { href: "/studio", label: "استودیوی طراحی" },
  { href: "/start", label: "شروع پروژه" },
  { href: "/about", label: "درباره من" },
  { href: "/contact", label: "تماس" },
];

const socialLabels: { key: keyof SiteSettings["socials"]; label: string }[] = [
  { key: "github", label: "GitHub" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "instagram", label: "Instagram" },
  { key: "telegram", label: "Telegram" },
  { key: "x", label: "X" },
];

export default function Footer({
  settings,
  services,
}: {
  settings: SiteSettings;
  services: Service[];
}) {
  const persianYear = new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(new Date());
  const socials = socialLabels.filter(({ key }) => settings.socials[key]);

  return (
    <footer className="bg-ink-900 text-night border-t border-[rgba(238,242,247,0.1)]">
      <div className="container-page pt-14 pb-8 md:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr_0.9fr_0.9fr]">
          <div>
            <div className="flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[rgba(238,242,247,0.18)] bg-ink-800"
                aria-hidden="true"
              >
                <span className="latin-display text-[17px] leading-none tracking-[0.04em] text-paper-100">
                  SHS
                </span>
              </span>
              <div>
                <p className="text-[17px] font-semibold text-paper-50">{settings.brandFa}</p>
                <p className="latin-display text-[14px] text-night-muted" dir="ltr">
                  {settings.brandEn}
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-[360px] text-[14px] leading-[1.95] text-night-muted">
              {settings.roleFa}. {settings.studioFa}
            </p>
            <div className="ticks mt-6 max-w-[220px] text-night-muted" aria-hidden="true" />
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-paper-50">دسترسی سریع</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[14px] sm:grid-cols-1">
              {siteLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-night-muted transition-colors hover:text-paper-50"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-paper-50">خدمات</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-[14px]">
              {services.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services#${service.slug}`}
                    className="text-night-muted transition-colors hover:text-paper-50"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-paper-50">ارتباط</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-[14px]">
              {settings.contactEmail ? (
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="break-url text-night-muted transition-colors hover:text-paper-50"
                    dir="ltr"
                  >
                    {settings.contactEmail}
                  </a>
                </li>
              ) : null}
              {settings.phone ? (
                <li>
                  <a
                    href={`tel:${settings.phone}`}
                    className="text-night-muted transition-colors hover:text-paper-50"
                    dir="ltr"
                  >
                    {toFaDigits(settings.phone)}
                  </a>
                </li>
              ) : null}
              {settings.location ? (
                <li className="text-night-muted">{settings.location}</li>
              ) : null}
              {socials.map(({ key, label }) => (
                <li key={key}>
                  <a
                    href={settings.socials[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-night-muted transition-colors hover:text-paper-50"
                    dir="ltr"
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/contact"
                  className="text-night-muted transition-colors hover:text-paper-50"
                >
                  فرم تماس
                </Link>
              </li>
              {!settings.contactEmail && !settings.phone && socials.length === 0 ? (
                <li className="text-[12px] leading-[1.8] text-night-muted">
                  راه‌های ارتباطی مستقیم هنوز ثبت نشده است. از فرم تماس استفاده کنید.
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[rgba(238,242,247,0.1)] pt-6 text-[12px] text-night-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {persianYear} {settings.brandFa} — همه حقوق محفوظ است.
          </p>
          <div className="flex items-center gap-5">
            <span className="latin-display text-[13px]" dir="ltr">
              {settings.brandEn}
            </span>
            <Link href="/admin" className="transition-colors hover:text-paper-50">
              ورود مدیر
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
