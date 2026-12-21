"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Briefcase,
  FolderKanban,
  Gauge,
  LayoutTemplate,
  LogOut,
  MessageSquare,
  ReceiptText,
  Settings2,
  ExternalLink,
} from "lucide-react";

const links = [
  { href: "/admin", label: "داشبورد", icon: Gauge, exact: true },
  { href: "/admin/orders", label: "سفارش‌ها", icon: ReceiptText },
  { href: "/admin/projects", label: "پروژه‌ها", icon: FolderKanban },
  { href: "/admin/services", label: "خدمات", icon: Settings2 },
  { href: "/admin/skills", label: "مهارت‌ها", icon: LayoutTemplate },
  { href: "/admin/experiences", label: "تجربه‌ها", icon: Briefcase },
  { href: "/admin/content", label: "محتوای سایت", icon: Settings2 },
  { href: "/admin/messages", label: "پیام‌ها", icon: MessageSquare },
];

export default function AdminShell({
  children,
  unreadMessages,
  brandFa,
}: {
  children: React.ReactNode;
  unreadMessages: number;
  brandFa: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="theme-admin min-h-screen bg-paper-100 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="bg-ink-900 text-night lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:block lg:px-5 lg:py-6">
          <Link href="/admin" className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[rgba(238,242,247,0.18)] bg-ink-800"
              aria-hidden="true"
            >
              <span className="latin-display text-[15px] leading-none text-paper-100">SHS</span>
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[14px] font-semibold text-paper-50">پنل مدیریت</span>
              <span className="mt-1 text-[11px] text-night-muted">{brandFa}</span>
            </span>
          </Link>
          <div className="flex items-center gap-1 lg:hidden">
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-[8px] text-night-muted hover:bg-ink-800 hover:text-paper-50"
              aria-label="مشاهده سایت"
            >
              <ExternalLink size={18} strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={busy}
              className="flex h-10 w-10 items-center justify-center rounded-[8px] text-night-muted hover:bg-ink-800 hover:text-paper-50"
              aria-label="خروج"
            >
              <LogOut size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <nav
          className="no-scrollbar flex gap-1 overflow-x-auto border-t border-[rgba(238,242,247,0.08)] px-3 py-2 lg:flex-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-t-0 lg:px-3 lg:py-2"
          aria-label="ناوبری پنل مدیریت"
        >
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href, link.exact);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-none items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[13.5px] transition-colors lg:flex-auto ${
                  active
                    ? "bg-ink-700 font-medium text-paper-50"
                    : "text-night-muted hover:bg-ink-800 hover:text-paper-50"
                }`}
              >
                <Icon size={17} strokeWidth={1.5} />
                <span>{link.label}</span>
                {link.href === "/admin/messages" && unreadMessages > 0 ? (
                  <span className="ms-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[10.5px] font-medium text-white">
                    {new Intl.NumberFormat("fa-IR").format(unreadMessages)}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-[rgba(238,242,247,0.08)] p-3 lg:block">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[13px] text-night-muted transition-colors hover:bg-ink-800 hover:text-paper-50"
          >
            <ExternalLink size={16} strokeWidth={1.5} />
            مشاهده سایت
          </Link>
          <button
            type="button"
            onClick={logout}
            disabled={busy}
            className="mt-1 flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[13px] text-night-muted transition-colors hover:bg-ink-800 hover:text-paper-50"
          >
            <LogOut size={16} strokeWidth={1.5} />
            {busy ? "در حال خروج…" : "خروج از حساب"}
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mx-auto max-w-[1160px] p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
