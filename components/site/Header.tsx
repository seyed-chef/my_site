"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const primaryLinks = [
  { href: "/", label: "خانه" },
  { href: "/skills", label: "مهارت‌ها" },
  { href: "/projects", label: "نمونه‌کارها" },
  { href: "/services", label: "خدمات" },
  { href: "/about", label: "درباره من" },
];

const secondaryLinks = [
  { href: "/studio", label: "استودیوی طراحی" },
  { href: "/process", label: "مسیر همکاری" },
  { href: "/contact", label: "تماس" },
];

export default function Header({
  brandFa,
  brandEn,
  studioFa,
}: {
  brandFa: string;
  brandEn: string;
  studioFa: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-[rgba(238,242,247,0.08)] bg-ink-950/80 text-night backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-px bg-gradient-to-l from-transparent via-accent-bright/35 to-transparent" aria-hidden="true" />
      <div className="container-page flex h-[68px] items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-3 shrink-0" aria-label={`${brandFa} — صفحه اصلی`}>
          <span
            className="icon-tile flex h-10 w-10 items-center justify-center rounded-[11px] transition-transform duration-200 group-hover:-rotate-3"
            aria-hidden="true"
          >
            <span className="latin-display text-[15px] leading-none tracking-[0.04em] text-paper-100">
              SHS
            </span>
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold text-paper-50">{brandFa}</span>
            <span className="mt-1 hidden text-[10.5px] text-night-muted sm:block" dir="ltr">
              {brandEn}
            </span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="ناوبری اصلی">
          {primaryLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-3.5 py-2 text-[14.5px] transition-colors duration-150 ${
                  active
                    ? "bg-[rgba(238,242,247,0.07)] text-paper-50"
                    : "text-night-muted hover:bg-[rgba(238,242,247,0.04)] hover:text-paper-50"
                }`}
              >
                {link.label}
                {active ? (
                  <span
                    className="absolute inset-x-4 -bottom-[1px] h-[2px] rounded-full bg-gradient-to-l from-clay-bright to-accent-bright"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/start" className="btn btn-light btn-sm hidden sm:inline-flex">
            شروع پروژه
          </Link>
          <button
            type="button"
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-[rgba(238,242,247,0.16)] text-paper-50 transition-colors hover:bg-ink-800"
            aria-label={open ? "بستن منو" : "باز کردن منو"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="lg:hidden fixed inset-x-0 top-[68px] bottom-0 z-40 overflow-y-auto bg-ink-950 text-night border-t border-[rgba(238,242,247,0.1)]"
        >
          <div className="container-page flex min-h-full flex-col py-8">
            <nav className="flex flex-col" aria-label="ناوبری موبایل">
              {primaryLinks.map((link, idx) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-[rgba(238,242,247,0.08)] py-4 text-[19px] font-medium"
                >
                  <span className={isActive(link.href) ? "text-paper-50" : "text-night-muted"}>
                    {link.label}
                  </span>
                  <span className="mono-index text-night-muted">
                    {new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 }).format(idx + 1)}
                  </span>
                </Link>
              ))}
            </nav>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              {secondaryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="text-[14px] text-night-muted hover:text-paper-50"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="mt-auto pt-8">
              <Link href="/start" onClick={() => setOpen(false)} className="btn btn-light w-full">
                شروع پروژه جدید
              </Link>
              <p className="mt-4 text-center text-[12px] text-night-muted">{studioFa}</p>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
