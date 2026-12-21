import Link from "next/link";
import { listOrders } from "@/lib/db";
import { orderStatusLabels } from "@/lib/seed";
import { formatDateFa, formatNumberFa, toFaDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "سفارش‌ها" };

type SP = Promise<{ status?: string }>;

const statusTone: Record<string, string> = {
  new: "border-accent/35 text-accent",
  reviewing: "border-warn/35 text-warn",
  approved: "border-ok/35 text-ok",
  in_progress: "border-accent/35 text-accent",
  done: "border-ok/35 text-ok",
  archived: "border-[rgba(20,26,33,0.2)] text-muted",
};

const tabs: { id: string; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "new", label: "جدید" },
  { id: "reviewing", label: "در حال بررسی" },
  { id: "approved", label: "تأییدشده" },
  { id: "in_progress", label: "در حال اجرا" },
  { id: "done", label: "تکمیل‌شده" },
  { id: "archived", label: "بایگانی" },
];

export default async function AdminOrdersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const active = sp.status && tabs.some((t) => t.id === sp.status) ? sp.status : "all";
  const all = listOrders();
  const orders = active === "all" ? all : all.filter((o) => o.status === active);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="display display-md">سفارش‌ها</h1>
        <p className="mt-1 text-[13px] text-muted">
          مشاهده، تغییر وضعیت، یادداشت خصوصی، فایل‌های پیوست و تولید بریف اختصاصی برای هر سفارش.
        </p>
      </div>

      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {tabs.map((t) => {
          const count = t.id === "all" ? all.length : all.filter((o) => o.status === t.id).length;
          const isActive = active === t.id;
          return (
            <Link
              key={t.id}
              href={t.id === "all" ? "/admin/orders" : `/admin/orders?status=${t.id}`}
              className={`flex h-9 flex-none items-center gap-2 rounded-[7px] px-3.5 text-[13px] transition-colors ${
                isActive
                  ? "bg-ink-900 text-paper-50"
                  : "border border-[rgba(20,26,33,0.12)] bg-paper-50 text-muted hover:text-body"
              }`}
            >
              {t.label}
              <span className={`mono-index ${isActive ? "text-paper-200" : "text-muted"}`}>
                {formatNumberFa(count)}
              </span>
            </Link>
          );
        })}
      </div>

      {orders.length ? (
        <div className="overflow-hidden rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-start text-[13px]">
              <thead>
                <tr className="border-b border-[rgba(20,26,33,0.1)] text-[11.5px] text-muted">
                  <th className="px-4 py-3 text-start font-medium">شناسه</th>
                  <th className="px-4 py-3 text-start font-medium">مشتری</th>
                  <th className="px-4 py-3 text-start font-medium">نوع پروژه</th>
                  <th className="px-4 py-3 text-start font-medium">بودجه</th>
                  <th className="px-4 py-3 text-start font-medium">تاریخ ثبت</th>
                  <th className="px-4 py-3 text-start font-medium">وضعیت</th>
                  <th className="px-4 py-3 text-start font-medium" />
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-b border-[rgba(20,26,33,0.06)] transition-colors last:border-0 hover:bg-paper-100/70"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="mono-index text-[12px] font-medium text-body hover:text-accent"
                        dir="ltr"
                      >
                        {o.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{o.contactName}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted" dir="ltr">
                        {o.contactEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3">{o.data.projectType || "—"}</td>
                    <td className="px-4 py-3 text-muted">{o.data.budget || "—"}</td>
                    <td className="px-4 py-3 text-muted">{formatDateFa(o.createdAt, false)}</td>
                    <td className="px-4 py-3">
                      <span className={`tag !text-[11.5px] ${statusTone[o.status] ?? ""}`}>
                        {orderStatusLabels[o.status] ?? o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="text-[12.5px] font-medium text-accent hover:underline"
                      >
                        مشاهده
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-[14px] border border-dashed border-[rgba(20,26,33,0.2)] bg-paper-50 px-6 py-14 text-center">
          <p className="text-[15px] font-semibold">
            {active === "all" ? "هنوز سفارشی ثبت نشده است" : "سفارشی با این وضعیت وجود ندارد"}
          </p>
          <p className="mt-2 text-[13px] text-muted">
            {active === "all"
              ? "سفارش‌های ثبت‌شده از صفحه «شروع پروژه» در این جدول نمایش داده می‌شوند."
              : "وضعیت دیگری را انتخاب کنید یا همه سفارش‌ها را ببینید."}
          </p>
          {active !== "all" ? (
            <Link href="/admin/orders" className="btn btn-dark btn-sm mt-5">
              نمایش همه سفارش‌ها ({toFaDigits(all.length)})
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
