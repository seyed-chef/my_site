import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ExternalLink, Github } from "lucide-react";
import ProjectVisual from "@/components/site/ProjectVisual";
import Reveal from "@/components/site/Reveal";
import {
  getProjectBySlug,
  getSettings,
  listPublicProjects,
} from "@/lib/db";
import { projectCategories } from "@/lib/seed";
import { categoryLabel } from "@/components/site/ProjectCard";
import { toFaDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Ctx): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "پروژه پیدا نشد" };
  return {
    title: `${project.title} — Case Study`,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({ params }: Ctx) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const settings = getSettings();
  const all = listPublicProjects();
  const currentIndex = all.findIndex((p) => p.id === project.id);
  const nextProject =
    all.length > 1 ? all[(currentIndex + 1 + all.length) % all.length] : null;

  const category = projectCategories.find((c) => c.id === project.category);

  return (
    <>
      {/* Case study hero */}
      <section className="relative overflow-hidden bg-ink-900 text-night">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="container-page relative pt-10 pb-12 md:pt-14 md:pb-16">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-[13px] text-night-muted transition-colors hover:text-paper-50"
          >
            <ArrowRight size={15} strokeWidth={1.5} />
            همه پروژه‌ها
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="mono-index text-accent-bright">
                  {project.year || "—"} · {category?.label ?? categoryLabel(project.category)}
                </span>
                <span className="tag tag-dark">{project.status}</span>
                {project.needsConfirmation ? (
                  <span className="tag !border-warn/45 !text-warn">نیازمند تأیید</span>
                ) : null}
              </div>
              <h1 className="display display-xl mt-4 text-paper-50">{project.title}</h1>
              <p className="lead !text-night-muted mt-5 max-w-[560px]">{project.summary}</p>

              <dl className="mt-7 grid gap-4 border-t border-[rgba(238,242,247,0.12)] pt-6 text-[13px] sm:grid-cols-3">
                <div>
                  <dt className="text-night-muted">نوع پروژه</dt>
                  <dd className="mt-1 font-medium text-paper-100">{project.kind || "—"}</dd>
                </div>
                <div>
                  <dt className="text-night-muted">سال</dt>
                  <dd className="mt-1 font-medium text-paper-100">{project.year || "—"}</dd>
                </div>
                <div>
                  <dt className="text-night-muted">نقش</dt>
                  <dd className="mt-1 font-medium leading-[1.8] text-paper-100">{project.role || "—"}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-light btn-sm"
                  >
                    مشاهده نسخه زنده
                    <ExternalLink size={15} strokeWidth={1.5} />
                  </a>
                ) : null}
                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-light btn-sm"
                  >
                    مخزن کد
                    <Github size={15} strokeWidth={1.5} />
                  </a>
                ) : null}
                {!project.liveUrl && !project.repoUrl ? (
                  <span className="text-[12.5px] text-night-muted">
                    نسخه زنده یا مخزن عمومی برای این پروژه ثبت نشده است.
                  </span>
                ) : null}
              </div>
            </div>

            <div className="overflow-hidden rounded-[16px] border border-[rgba(238,242,247,0.14)] bg-ink-800 p-2 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.8)]">
              <ProjectVisual variant={project.visual} />
            </div>
          </div>
        </div>
        <div className="container-page relative pb-6">
          <div className="ticks text-night-muted" aria-hidden="true" />
        </div>
      </section>

      {/* Body */}
      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <div className="flex flex-col gap-12">
            {project.needsConfirmation ? (
              <div className="rounded-[10px] border border-warn/35 bg-warn/5 px-4 py-3 text-[13px] leading-[1.9] text-warn">
                این Case Study هنوز توسط مالک سایت تأیید نشده و به‌عنوان پیش‌نویس نگهداری می‌شود.
              </div>
            ) : null}

            <Reveal className="grid gap-8 sm:grid-cols-2">
              <div>
                <p className="eyebrow">
                  <span className="mono-index text-accent">۰۱</span>
                  <span className="ticks-short" aria-hidden="true" />
                  <span>هدف پروژه</span>
                </p>
                <p className="mt-4 text-[15px] leading-[2] text-body">{project.goal || "—"}</p>
              </div>
              <div>
                <p className="eyebrow">
                  <span className="mono-index text-accent">۰۲</span>
                  <span className="ticks-short" aria-hidden="true" />
                  <span>مسئله اصلی</span>
                </p>
                <p className="mt-4 text-[15px] leading-[2] text-body">{project.problem || "—"}</p>
              </div>
            </Reveal>

            <Reveal>
              <p className="eyebrow">
                <span className="mono-index text-accent">۰۳</span>
                <span className="ticks-short" aria-hidden="true" />
                <span>راه‌حل پیاده‌سازی‌شده</span>
              </p>
              <p className="mt-4 max-w-[78ch] text-[15.5px] leading-[2] text-body">
                {project.solution || "—"}
              </p>
            </Reveal>

            {project.features.length ? (
              <Reveal>
                <p className="eyebrow">
                  <span className="mono-index text-accent">۰۴</span>
                  <span className="ticks-short" aria-hidden="true" />
                  <span>امکانات مهم</span>
                </p>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {project.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-3 rounded-[10px] border border-[rgba(238,242,247,0.1)] bg-ink-850 px-4 py-3 text-[14px] leading-[1.85]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-accent/10 text-accent">
                        <Check size={13} strokeWidth={2} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}

            <Reveal className="grid gap-8">
              <div className="rounded-[14px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-5 sm:p-6">
                <p className="eyebrow">
                  <span className="mono-index text-accent">۰۵</span>
                  <span className="ticks-short" aria-hidden="true" />
                  <span>معماری و ساختار فنی</span>
                </p>
                <p className="mt-4 text-[14.5px] leading-[2] text-body">
                  {project.architecture || "—"}
                </p>
              </div>
              <div className="rounded-[14px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-5 sm:p-6">
                <p className="eyebrow">
                  <span className="mono-index text-accent">۰۶</span>
                  <span className="ticks-short" aria-hidden="true" />
                  <span>جزئیات طراحی</span>
                </p>
                <p className="mt-4 text-[14.5px] leading-[2] text-body">
                  {project.designNotes || "—"}
                </p>
              </div>
            </Reveal>

            {project.sections.map((section, i) => (
              <Reveal key={section.heading}>
                <p className="eyebrow">
                  <span className="mono-index text-accent">
                    {toFaDigits(String(i + 7).padStart(2, "0"))}
                  </span>
                  <span className="ticks-short" aria-hidden="true" />
                  <span>{section.heading}</span>
                </p>
                <p className="mt-4 max-w-[78ch] text-[15px] leading-[2] text-body">
                  {section.body}
                </p>
              </Reveal>
            ))}

            <Reveal>
              <p className="eyebrow">
                <span className="mono-index text-accent">۰۷</span>
                <span className="ticks-short" aria-hidden="true" />
                <span>تکنولوژی‌های استفاده‌شده</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tech.length ? (
                  project.tech.map((t) => (
                    <span key={t} className="tag !h-8 !px-3 !text-[13px]">
                      {t}
                    </span>
                  ))
                ) : (
                  <span className="text-[13.5px] text-muted">ثبت نشده است</span>
                )}
              </div>
              <p className="mt-4 text-[14px] leading-[1.95] text-muted">
                <strong className="font-medium text-body">وضعیت فعلی:</strong> {project.status}
              </p>
            </Reveal>
          </div>

          {/* Sidebar */}
          <Reveal delay={80}>
            <aside className="flex flex-col gap-4 lg:sticky lg:top-[92px]">
              <div className="rounded-[14px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-5">
                <p className="text-[12.5px] leading-[1.9] text-muted">
                  پروژه مشابهی در ذهن دارید؟ نیازمندی‌ها را ثبت کنید تا درباره آن حرف بزنیم.
                </p>
                <Link href="/start" className="btn btn-accent btn-sm mt-4 w-full">
                  شروع پروژه مشابه
                </Link>
              </div>
              <div className="rounded-[14px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-5">
                <p className="text-[12px] text-muted">دسته‌بندی</p>
                <p className="mt-1 text-[14px] font-medium">{category?.label ?? "—"}</p>
                <div className="ticks mt-4 text-body" aria-hidden="true" />
                <p className="mt-3 text-[12px] text-muted">صاحب پروژه</p>
                <p className="mt-0.5 text-[14px] font-medium">{settings.brandFa}</p>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      {/* Next project */}
      {nextProject ? (
        <section className="section-tight border-t border-[rgba(238,242,247,0.1)] bg-ink-850">
          <div className="container-page">
            <p className="eyebrow">
              <span className="mono-index text-accent">پروژه بعدی</span>
              <span className="ticks-short" aria-hidden="true" />
            </p>
            <Link
              href={`/projects/${nextProject.slug}`}
              className="mt-5 flex flex-col gap-5 rounded-[16px] border border-[rgba(238,242,247,0.12)] bg-ink-900 p-4 transition-colors hover:border-[rgba(238,242,247,0.34)] sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div>
                <p className="mono-index text-muted">{nextProject.kind}</p>
                <h2 className="display display-md mt-2">{nextProject.title}</h2>
                <p className="mt-2 max-w-[56ch] text-[14px] leading-[1.9] text-muted">
                  {nextProject.summary}
                </p>
              </div>
              <span className="btn btn-accent shrink-0">
                مشاهده Case Study
                <ArrowLeft size={16} strokeWidth={1.5} />
              </span>
            </Link>
          </div>
        </section>
      ) : null}
    </>
  );
}
