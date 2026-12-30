"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import type { MessageRecord } from "@/lib/types";
import { formatDateFa } from "@/lib/utils";

export default function MessagesAdmin({ messages }: { messages: MessageRecord[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);

  async function toggleRead(m: MessageRecord) {
    setError("");
    const res = await fetch(`/api/messages/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: !m.read }),
    });
    if (res.ok) router.refresh();
    else setError("تغییر وضعیت انجام نشد");
  }

  async function remove(m: MessageRecord) {
    if (!window.confirm(`پیام «${m.name}» حذف شود؟`)) return;
    setError("");
    const res = await fetch(`/api/messages/${m.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else setError("حذف انجام نشد");
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="display display-md">پیام‌ها و درخواست‌های سریع</h1>
        <p className="mt-1 text-[13px] text-muted">
          پیام‌های صفحه تماس و درخواست‌های سریع صفحه شروع پروژه (اسم، شماره تماس و توضیح کوتاه).
        </p>
      </div>

      {error ? (
        <p role="alert" className="rounded-[8px] border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-[13px] text-danger">
          {error}
        </p>
      ) : null}

      {messages.length ? (
        <div className="flex flex-col gap-3">
          {messages.map((m) => {
            const open = openId === m.id;
            return (
              <article
                key={m.id}
                className={`rounded-[14px] border bg-paper-50 p-4 sm:p-5 ${
                  m.read ? "border-[rgba(20,26,33,0.1)]" : "border-accent/35"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[14.5px] font-semibold">{m.name}</h2>
                      {!m.read ? (
                        <span className="tag !h-5 !border-accent/35 !text-[10.5px] !text-accent">
                          جدید
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
                      {m.email ? (
                        <a href={`mailto:${m.email}`} className="hover:text-accent" dir="ltr">
                          {m.email}
                        </a>
                      ) : null}
                      {m.phone ? (
                        <a href={`tel:${m.phone}`} className="hover:text-accent" dir="ltr">
                          {m.phone}
                        </a>
                      ) : null}
                    </div>
                    {m.subject ? (
                      <p className="mt-1.5 text-[13px] font-medium">{m.subject}</p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="me-2 text-[11.5px] text-muted">
                      {formatDateFa(m.createdAt)}
                    </span>
                    {m.email ? (
                      <a
                        href={`mailto:${m.email}?subject=${encodeURIComponent(`پاسخ: ${m.subject || "پیام شما"}`)}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[rgba(20,26,33,0.14)] px-2.5 text-[12px] hover:border-accent hover:text-accent"
                      >
                        <Mail size={13} strokeWidth={1.5} />
                        پاسخ
                      </a>
                    ) : m.phone ? (
                      <a
                        href={`tel:${m.phone}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[rgba(20,26,33,0.14)] px-2.5 text-[12px] hover:border-accent hover:text-accent"
                      >
                        <Mail size={13} strokeWidth={1.5} />
                        تماس
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => toggleRead(m)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[rgba(20,26,33,0.14)] px-2.5 text-[12px] hover:border-accent hover:text-accent"
                    >
                      {m.read ? (
                        <>
                          <Mail size={13} strokeWidth={1.5} />
                          خوانده‌نشده
                        </>
                      ) : (
                        <>
                          <MailOpen size={13} strokeWidth={1.5} />
                          خوانده شد
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(m)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[rgba(20,26,33,0.14)] text-muted hover:border-danger hover:text-danger"
                      aria-label="حذف پیام"
                    >
                      <Trash2 size={13} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <p
                  className={`mt-3 whitespace-pre-wrap text-[13.5px] leading-[1.95] text-body ${
                    open ? "" : "line-clamp-2"
                  }`}
                >
                  {m.body}
                </p>
                {m.body.length > 140 ? (
                  <button
                    type="button"
                    className="mt-2 text-[12.5px] font-medium text-accent hover:underline"
                    onClick={() => setOpenId(open ? null : m.id)}
                  >
                    {open ? "بستن متن" : "نمایش متن کامل"}
                  </button>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[14px] border border-dashed border-[rgba(20,26,33,0.2)] bg-paper-50 px-6 py-14 text-center">
          <p className="text-[15px] font-semibold">هنوز پیامی دریافت نشده است</p>
          <p className="mt-2 text-[13px] text-muted">
            پیام‌های فرم صفحه تماس در این جا نمایش داده می‌شوند.
          </p>
        </div>
      )}
    </div>
  );
}
