"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus } from "lucide-react";
import type { Project } from "@/lib/types";

export default function ProjectsAdmin({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function toggleVisibility(project: Project) {
    const publish = project.visibility !== "public";
    if (
      !publish &&
      !window.confirm(
        `پروژه «${project.title}» از سایت عمومی مخفی شود؟ اطلاعات در دیتابیس می‌ماند و بعداً می‌توانید دوباره منتشرش کنید.`,
      )
    ) {
      return;
    }
    setBusyId(project.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...project,
          visibility: publish ? "public" : "draft",
          status: publish && project.status === "پیش‌نویس" ? "منتشرشده" : project.status,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) setError(json.error || "عملیات انجام نشد");
      else router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="display display-md">مدیریت پروژه‌ها</h1>
          <p className="mt-1 max-w-[600px] text-[13px] leading-[1.9] text-muted">
            پروژه‌های «عمومی» در سایت نمایش داده می‌شوند. پروژه‌های «پیش‌نویس» فقط در همین پنل دیده
            می‌شوند و برای انتشار باید آن‌ها را عمومی کنید.
          </p>
        </div>
        <Link href="/admin/projects/new" className="btn btn-accent btn-sm">
          <Plus size={16} strokeWidth={1.5} />
          افزودن پروژه
        </Link>
      </div>

      {error ? (
        <p role="alert" className="rounded-[8px] border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-[13px] text-danger">
          {error}
        </p>
      ) : null}

      {projects.length ? (
        <div className="overflow-hidden rounded-[14px] border border-[rgba(20,26,33,0.1)] bg-paper-50">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-start text-[13px]">
              <thead>
                <tr className="border-b border-[rgba(20,26,33,0.1)] text-[11.5px] text-muted">
                  <th className="px-4 py-3 text-start font-medium">پروژه</th>
                  <th className="px-4 py-3 text-start font-medium">نشانی</th>
                  <th className="px-4 py-3 text-start font-medium">دسته</th>
                  <th className="px-4 py-3 text-start font-medium">نمایش</th>
                  <th className="px-4 py-3 text-start font-medium">ویژه</th>
                  <th className="px-4 py-3 text-start font-medium">ترتیب</th>
                  <th className="px-4 py-3 text-start font-medium" />
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-b border-[rgba(20,26,33,0.06)] last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{p.title}</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {p.needsConfirmation ? (
                          <span className="tag !h-5 !text-[10.5px] !border-warn/35 !text-warn">
                            نیازمند تأیید
                          </span>
                        ) : null}
                        {p.visibility === "public" ? (
                          <a
                            href={`/projects/${p.slug}`}
                            target="_blank"
                            className="text-[11.5px] text-accent hover:underline"
                          >
                            مشاهده در سایت
                          </a>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3" dir="ltr">
                      <span className="mono-index text-[11.5px] text-muted">{p.slug}</span>
                    </td>
                    <td className="px-4 py-3 text-muted">{p.category}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`tag !text-[11.5px] ${
                          p.visibility === "public" ? "!border-ok/35 !text-ok" : ""
                        }`}
                      >
                        {p.visibility === "public" ? "عمومی" : "پیش‌نویس"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">{p.featured ? "بله" : "—"}</td>
                    <td className="num px-4 py-3 text-muted">{p.sort}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/projects/${p.id}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[rgba(20,26,33,0.14)] px-2.5 text-[12px] hover:border-accent hover:text-accent"
                        >
                          <Pencil size={13} strokeWidth={1.5} />
                          ویرایش
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleVisibility(p)}
                          disabled={busyId === p.id}
                          className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] border px-2.5 text-[12px] ${
                            p.visibility === "public"
                              ? "border-[rgba(20,26,33,0.14)] text-muted hover:border-danger hover:text-danger"
                              : "border-ok/40 text-ok hover:border-ok"
                          }`}
                          title={p.visibility === "public" ? "مخفی کردن از سایت" : "انتشار در سایت"}
                        >
                          {p.visibility === "public" ? (
                            <>
                              <EyeOff size={13} strokeWidth={1.5} />
                              مخفی کردن
                            </>
                          ) : (
                            <>
                              <Eye size={13} strokeWidth={1.5} />
                              انتشار
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-[14px] border border-dashed border-[rgba(20,26,33,0.2)] bg-paper-50 px-6 py-14 text-center">
          <p className="text-[15px] font-semibold">هنوز پروژه‌ای ثبت نشده است</p>
          <Link href="/admin/projects/new" className="btn btn-dark btn-sm mt-5">
            افزودن اولین پروژه
          </Link>
        </div>
      )}
    </div>
  );
}
