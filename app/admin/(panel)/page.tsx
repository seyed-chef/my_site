import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  listMessages,
  listOrders,
  listPublicProjects,
  orderStats,
} from "@/lib/db";
import { orderStatusLabels } from "@/lib/seed";
import { formatDateFa, formatNumberFa } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusTone: Record<string, string> = {
  new: "border-accent/35 text-accent",
  reviewing: "border-warn/35 text-warn",
  approved: "border-ok/35 text-ok",
  in_progress: "border-accent/35 text-accent",
  done: "border-ok/35 text-ok",
  archived: "border-[rgba(20,26,33,0.2)] text-muted",
};

export default function AdminOverviewPage() {
  const stats = orderStats();
  const orders = listOrders().slice(0, 6);
  const messages = listMessages().slice(0, 4);
  const publicProjects = listPublicProjects();

  const quickLinks = [
    { href: "/admin/orders", label: "سفارش‌ها", note: "بررسی، وضعیت و بریف پروژه" },
    { href: "/admin/projects", label: "پروژه‌ها", note: "افزودن، ویرایش و انتشار نمونه‌کار" },
    { href: "/admin/services", label: "خدمات", note: "فعال، غیرفعال یا حذف خدمت" },
    { href: "/admin/skills", label: "مهارت‌ها", note: "مهارت، انگشت و سطح تجربه" },
    { href: "/admin/experiences", label: "تجربه‌ها", note: "تجربه‌های صفحه درباره من" },
    { href: "/admin/content", label: "محتوای سایت", note: "متن‌ها، تماس، صفحه اصلی و SEO" },
    { href: "/admin/messages", label: "پیام‌ها", note: "پیام‌های فرم تماس" },
  ];

  const cards = [
    { label: "کل سفارش‌ها", value: stats.totalOrders },
    { label: "سفارش‌های جدید", value: stats.newOrders },
    { label: "در حال بررسی", value: stats.reviewingOrders },
    { label: "تأییدشده", value: stats.approvedOrders },
    { label: "در حال اجرا", value: stats.inProgressOrders },
    { label: "تکمیل‌شده", value: stats.doneOrders },
    { label: "پیام‌های خوانده‌نشده", value: stats.unreadMessages },
    { label: "پروژه‌های منتشرشده", value: publicProjects.length },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="display display-md">داشبورد</h1>
        <p className="mt-1 text-[13px] text-muted">
          خلاصه وضعیت سفارش‌ها، پیام‌ها و پروژه‌ها در یک نگاه.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((q) => (
          <Link
            key={q.href}
            href={q.href}
            className="group flex items-center justify-between gap-3 rounded-[10px] border border-[rgba(20,26,33,0.1)] bg-paper-50 px-4 py-3 transition-colors hover:border-accent"
          >
            <span>
              <span className="block text-[13.5px] font-medium">{q.label}</span>
              <span className="mt-0.5 block text-[11.5px] text-muted">{q.note}</span>
            </span>
            <ArrowLeft
              size={15}
              strokeWidth={1.5}
              className="flex-none text-muted transition-colors group-hover:text-accent"
            />
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-[12px] border border-[rgba(20,26,33,0.1)] bg-paper-50 p-4"
          >
            <p className="text-[12px] text-muted">{c.label}</p>
            <p className="num mt-2 text-[28px] font-semibold leading-none text-body">
              {formatNumberFa(c.value)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50">
          <div className="flex items-center justify-between gap-4 border-b border-[rgba(20,26,33,0.08)] px-5 py-4">
            <h2 className="text-[15px] font-semibold">سفارش‌های اخیر</h2>
            <Link href="/admin/orders" className="link-underline !text-[12.5px]">
              همه سفارش‌ها
              <ArrowLeft size={14} strokeWidth={1.5} />
            </Link>
          </div>
          {orders.length ? (
            <ul className="divide-y divide-[rgba(20,26,33,0.07)]">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-paper-100/70"
                  >
                    <div className="min-w-0">
                      <p className="mono-index text-[12px] text-body" dir="ltr">
                        {o.id}
                      </p>
                      <p className="mt-1 truncate text-[13px] text-muted">
                        {o.contactName} — {o.data.projectType || "—"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[11.5px] text-muted">{formatDateFa(o.createdAt, false)}</span>
                      <span className={`tag !text-[11.5px] ${statusTone[o.status] ?? ""}`}>
                        {orderStatusLabels[o.status] ?? o.status}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-[13px] text-muted">
              هنوز سفارشی ثبت نشده است. سفارش‌های جدید از صفحه «شروع پروژه» در اینجا نمایش داده
              می‌شوند.
            </p>
          )}
        </section>

        <div className="flex flex-col gap-4">
          <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50">
            <div className="flex items-center justify-between gap-4 border-b border-[rgba(20,26,33,0.08)] px-5 py-4">
              <h2 className="text-[15px] font-semibold">پیام‌های اخیر</h2>
              <Link href="/admin/messages" className="link-underline !text-[12.5px]">
                همه پیام‌ها
              </Link>
            </div>
            {messages.length ? (
              <ul className="divide-y divide-[rgba(20,26,33,0.07)]">
                {messages.map((m) => (
                  <li key={m.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-medium">{m.name}</p>
                      {!m.read ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-label="خوانده‌نشده" />
                      ) : null}
                    </div>
                    <p className="mt-1 line-clamp-1 text-[12.5px] text-muted">{m.body}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-8 text-center text-[13px] text-muted">پیامی ثبت نشده است.</p>
            )}
          </section>

          <section className="rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-ink-900 p-5 text-night">
            <h2 className="text-[14px] font-semibold text-paper-50">یادآوری انتشار</h2>
            <p className="mt-2 text-[12.5px] leading-[1.9] text-night-muted">
              پروژه‌ها، مهارت‌ها و خدمات دارای برچسب «نیازمند تأیید» با دقت بررسی شوند و سپس از
              پنل تأیید یا غیرفعال شوند.
            </p>
            <Link href="/admin/skills" className="btn btn-light btn-sm mt-4 w-full">
              بررسی مهارت‌ها
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
