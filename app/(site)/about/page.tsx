import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import Reveal from "@/components/site/Reveal";
import SectionHead from "@/components/site/SectionHead";
import { getSettings, listExperiences, listPublicProjects } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "درباره من",
  description:
    "درباره سید حسین شفائی؛ سازنده محصولات دیجیتال و توسعه‌دهنده وب. رویکرد کار، ارزش‌ها و تجربه‌های پروژه‌محور.",
};

export default function AboutPage() {
  const settings = getSettings();
  const experiences = listExperiences();
  const projects = listPublicProjects();
  const paragraphs = settings.aboutBody.split(/\n\s*\n/).filter(Boolean);
  const principles = settings.aboutPrinciples.split("\n").map((p) => p.trim()).filter(Boolean);

  return (
    <>
      <PageHero
        index="۰۱"
        label="درباره من"
        title={
          <>
            {settings.brandFa}؛ {settings.roleFa}
          </>
        }
        lead={settings.aboutLead}
      />

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <Reveal>
            <div className="prose-fa text-[15.5px]">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {principles.length ? (
              <div className="mt-10">
                <h2 className="display display-md">اصولی که در کار رعایت می‌کنم</h2>
                <ul className="mt-5 flex flex-col">
                  {principles.map((p, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-4 border-t border-[rgba(238,242,247,0.1)] py-4 text-[14.5px] leading-[1.9] text-body last:border-b"
                    >
                      <span className="mono-index mt-1.5 flex-none text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Reveal>

          <Reveal delay={80}>
            <aside className="rounded-[16px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-5 lg:sticky lg:top-[92px]">
              <p className="mono-index text-muted" dir="ltr">
                {settings.brandEn}
              </p>
              <h2 className="mt-2 text-[19px] font-semibold">{settings.brandFa}</h2>
              <p className="mt-1 text-[13.5px] leading-[1.9] text-muted">{settings.roleFa}</p>
              <div className="ticks mt-5 text-body" aria-hidden="true" />
              <dl className="mt-5 flex flex-col gap-3.5 text-[13.5px]">
                <div>
                  <dt className="text-[11.5px] text-muted">استودیو</dt>
                  <dd className="mt-0.5 font-medium">{settings.studioFa}</dd>
                </div>
                {settings.location ? (
                  <div>
                    <dt className="text-[11.5px] text-muted">موقعیت</dt>
                    <dd className="mt-0.5">{settings.location}</dd>
                  </div>
                ) : null}
                {settings.availability ? (
                  <div>
                    <dt className="text-[11.5px] text-muted">وضعیت</dt>
                    <dd className="mt-0.5 flex items-center gap-2">
                      <span className="status-dot" aria-hidden="true" />
                      {settings.availability}
                    </dd>
                  </div>
                ) : null}
                {settings.contactEmail ? (
                  <div>
                    <dt className="text-[11.5px] text-muted">ایمیل</dt>
                    <dd className="mt-0.5">
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="break-url text-accent hover:underline"
                        dir="ltr"
                      >
                        {settings.contactEmail}
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
              <div className="mt-6 flex flex-col gap-2.5">
                <Link href="/start" className="btn btn-accent w-full">
                  شروع یک پروژه
                  <ArrowLeft size={16} strokeWidth={1.5} />
                </Link>
                <Link href="/contact" className="btn btn-outline-light w-full">
                  تماس
                </Link>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      {/* Experiences */}
      <section className="section-tight border-t border-[rgba(238,242,247,0.1)] bg-ink-850">
        <div className="container-page">
          <Reveal>
            <SectionHead
              index="۰۲"
              label="تجربه‌ها و حوزه‌های فعالیت"
              title="تجربه‌های پروژه‌محور"
            />
          </Reveal>

          <ol className="mt-10 flex flex-col">
            {experiences.map((exp, i) => {
              const related = projects.find((p) => p.slug === exp.relatedProject);
              return (
                <Reveal as="li" key={exp.id} delay={i * 60}>
                  <article className="grid gap-5 border-t border-[rgba(238,242,247,0.12)] py-8 last:border-b lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="mono-index flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(238,242,247,0.16)] bg-ink-800 text-body">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="tag">{exp.type}</span>
                      </div>
                      <p className="mt-3 text-[13px] font-medium text-body">{exp.field}</p>
                      <p className="mono-index mt-1 text-muted">{exp.period}</p>
                      {exp.needsConfirmation ? (
                        <p className="mt-2 inline-flex rounded-[5px] border border-warn/35 px-2 py-0.5 text-[11px] text-warn">
                          نیازمند تأیید
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <h3 className="display display-md !text-[21px]">{exp.title}</h3>
                      <p className="mt-3 max-w-[68ch] text-[14.5px] leading-[1.95] text-muted">
                        {exp.description}
                      </p>

                      <dl className="mt-5 grid gap-4 text-[13.5px] leading-[1.9] sm:grid-cols-2">
                        <div>
                          <dt className="text-[11.5px] text-muted">نقش من</dt>
                          <dd className="mt-0.5">{exp.role}</dd>
                        </div>
                        <div>
                          <dt className="text-[11.5px] text-muted">مسئله‌ای که حل شد</dt>
                          <dd className="mt-0.5">{exp.problem}</dd>
                        </div>
                      </dl>

                      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {exp.tech.map((t) => (
                            <span key={t} className="tag">
                              {t}
                            </span>
                          ))}
                        </div>
                        {related ? (
                          <Link href={`/projects/${related.slug}`} className="link-underline">
                            مشاهده Case Study: {related.title}
                            <ArrowLeft size={14} strokeWidth={1.5} />
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </ol>

        </div>
      </section>
    </>
  );
}
