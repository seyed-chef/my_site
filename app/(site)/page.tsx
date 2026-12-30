import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import HeroScene from "@/components/site/HeroScene";
import ProjectCard from "@/components/site/ProjectCard";
import Reveal from "@/components/site/Reveal";
import SectionHead from "@/components/site/SectionHead";
import ServiceIcon from "@/components/site/ServiceIcon";
import SkillsHands from "@/components/site/SkillsHands";
import StudioPreview from "@/components/site/StudioPreview";
import {
  getSettings,
  listFeaturedProjects,
  listPublicProjects,
  listPublicServices,
  listPublicSkills,
} from "@/lib/db";
import { skillCategories, skillLevels } from "@/lib/seed";
import { pageMetadata } from "@/lib/seo";
import { toFaDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const settings = getSettings();
  return pageMetadata({
    title: settings.seoTitle || settings.brandFa,
    description: settings.seoDescription,
    path: "/",
    absoluteTitle: true,
  });
}

/*
 * Section order follows conversion research for service studios:
 * promise (hero) → proof (selected work) → offer (services) →
 * differentiator (skills hands) → how it works (process) → tool (studio) → ask (CTA).
 */
export default function HomePage() {
  const settings = getSettings();
  const featured = listFeaturedProjects(4);
  const skills = listPublicSkills();
  const services = listPublicServices();
  const projects = listPublicProjects().map((p) => ({ slug: p.slug, title: p.title }));

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-900 text-night">
        <div
          className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(180deg,#000_0%,transparent_88%)]"
          aria-hidden="true"
        />
        <span className="blob -top-40 end-[8%] h-[460px] w-[460px] bg-accent/25" aria-hidden="true" />
        <span className="blob top-24 start-[-120px] h-[380px] w-[380px] bg-clay/10" aria-hidden="true" />
        <div className="container-page relative grid gap-12 pt-12 pb-16 md:pt-20 md:pb-24 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-14">
          <div className="hero-enter">
            <div className="eyebrow eyebrow-host">
              <span className="status-dot" aria-hidden="true" />
              <span>{settings.heroEyebrow}</span>
            </div>
            <h1 className="display display-xl text-shine mt-6">{settings.heroTitle}</h1>
            <p className="lead !text-night-muted mt-5 max-w-[560px]">{settings.heroLead}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/start" className="btn btn-light">
                شروع یک پروژه
                <ArrowLeft size={17} strokeWidth={1.5} />
              </Link>
              <Link href="/projects" className="btn btn-outline-light">
                مشاهده پروژه‌ها
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[rgba(238,242,247,0.12)] pt-6">
              <span className="flex flex-col">
                <span className="latin-display text-[24px] leading-none text-paper-50">
                  {toFaDigits(projects.length)}
                </span>
                <span className="mt-1.5 text-[12px] text-night-muted">نمونه‌کار</span>
              </span>
              <span className="flex flex-col">
                <span className="latin-display text-[24px] leading-none text-paper-50">
                  {toFaDigits(skills.length)}
                </span>
                <span className="mt-1.5 text-[12px] text-night-muted">مهارت</span>
              </span>
              <span className="flex flex-col">
                <span className="latin-display text-[24px] leading-none text-paper-50">
                  {toFaDigits(services.length)}
                </span>
                <span className="mt-1.5 text-[12px] text-night-muted">خدمت</span>
              </span>
              {settings.availability ? (
                <span className="flex items-center gap-2 self-center rounded-full border border-ok/30 bg-ok/10 px-3 py-1.5 text-[12.5px] text-paper-100">
                  <span className="status-dot !bg-ok" aria-hidden="true" />
                  {settings.availability}
                </span>
              ) : null}
              <Link href="/studio" className="link-underline on-dark !text-[13px] self-center">
                استودیوی طراحی
              </Link>
            </div>
          </div>

          <div className="hero-enter-delay">
            <HeroScene />
          </div>
        </div>
      </section>

      {/* Selected work — evidence right after the promise */}
      <section className="section">
        <div className="container-page">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHead
              index="۰۱"
              label="نمونه‌کارهای منتخب"
              title={settings.workTitle}
            />
            <Link href="/projects" className="link-underline shrink-0">
              همه پروژه‌ها
              <ArrowLeft size={15} strokeWidth={1.5} />
            </Link>
          </Reveal>

          {featured.length ? (
            <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {featured.map((project, i) => (
                <Reveal key={project.id} className="min-w-0 h-full" delay={i * 60}>
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-[14px] border border-dashed border-[rgba(238,242,247,0.2)] bg-ink-850 px-6 py-12 text-center text-muted">
              هنوز پروژه‌ای برای نمایش منتشر نشده است.
            </div>
          )}
        </div>
      </section>

      {/* Services — route each visitor to the right offer */}
      <section className="section border-y border-[rgba(238,242,247,0.08)] bg-ink-900">
        <div className="container-page">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHead index="۰۲" label="خدمات" title={settings.servicesTitle} />
            <Link href="/services" className="link-underline shrink-0">
              جزئیات همه خدمات
              <ArrowLeft size={15} strokeWidth={1.5} />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((service, i) => (
              <Reveal key={service.id} delay={i * 50}>
                <Link
                  href={`/services#${service.slug}`}
                  className="card-hover flex h-full flex-col rounded-[16px] border border-[rgba(238,242,247,0.1)] bg-[linear-gradient(180deg,rgba(20,38,34,0.8),rgba(12,25,23,0.9))] p-5"
                >
                  <span className="flex w-full items-center justify-between">
                    <span className="icon-tile flex h-11 w-11 items-center justify-center rounded-[11px] text-accent-bright">
                      <ServiceIcon name={service.icon} size={21} />
                    </span>
                    <span className="mono-index text-muted">
                      {toFaDigits(String(i + 1).padStart(2, "0"))}
                    </span>
                  </span>
                  <h3 className="mt-5 text-[17px] font-semibold leading-[1.6] text-body">
                    {service.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[13.5px] leading-[1.95] text-muted">
                    {service.summary}
                  </p>
                  <span className="link-underline mt-5">
                    جزئیات خدمت
                    <ArrowLeft size={14} strokeWidth={1.5} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Signature piece: ten fingers, ten skills */}
      <SkillsHands
        skills={skills}
        categories={skillCategories}
        levels={skillLevels}
        projects={projects}
        title={settings.skillsTitle}
      />

      {/* Process — remove the "is this hard?" doubt */}
      <section className="section-tight">
        <div className="container-page">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHead index="۰۳" label="مسیر همکاری" title={settings.processTitle} />
            <Link href="/process" className="link-underline shrink-0">
              توضیح کامل مسیر
              <ArrowLeft size={15} strokeWidth={1.5} />
            </Link>
          </Reveal>

          <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {settings.processSteps.slice(0, 4).map((step, i) => (
              <Reveal as="li" key={`${step.title}-${i}`} delay={i * 40} className="h-full">
                <div className="step-card">
                  <span className="step-number">{toFaDigits(String(i + 1).padStart(2, "0"))}</span>
                  <h3 className="mt-4 text-[15.5px] font-semibold text-body">{step.title}</h3>
                  <p className="mt-2 text-[13px] leading-[1.9] text-muted">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Design studio promo */}
      <section className="section relative overflow-hidden border-y border-[rgba(238,242,247,0.08)] bg-ink-900 text-night">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
            <Reveal>
              <SectionHead
                onDark
                index="۰۴"
                label="استودیوی طراحی"
                title={settings.studioTitle}
                lead={settings.studioLead}
              />
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/studio" className="btn btn-light">
                  ورود به استودیوی طراحی
                  <ArrowLeft size={17} strokeWidth={1.5} />
                </Link>
                <Link href="/start" className="btn btn-outline-light">
                  شروع سفارش پروژه
                </Link>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="relative rounded-[20px] border border-[rgba(238,242,247,0.14)] bg-ink-800 p-2 shadow-[0_40px_90px_-44px_rgba(0,0,0,0.9)]">
                <span className="blob -bottom-16 end-[12%] -z-0 h-[220px] w-[220px] bg-accent/25" aria-hidden="true" />
                <div className="flex items-center gap-2 px-2 py-2">
                  <span className="flex gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-ink-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-ink-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-ink-500" />
                  </span>
                  <span
                    className="mx-auto rounded-[5px] border border-[rgba(238,242,247,0.1)] bg-ink-950 px-3 py-0.5 text-[11px] text-night-muted"
                    dir="ltr"
                  >
                    design-studio — live preview
                  </span>
                  <span className="w-10" aria-hidden="true" />
                </div>
                <div className="overflow-hidden rounded-[12px] border border-[rgba(238,242,247,0.08)]">
                  <StudioPreview
                    styleId="editorial"
                    paletteId="earthy-natural"
                    fontId="naskh"
                    motionId="subtle"
                    device="desktop"
                    brandName="برند شما"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="section-tight bg-ink-950">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-[24px] border border-[rgba(238,242,247,0.12)] bg-[linear-gradient(135deg,#0f2723,#0c1917_55%,#1a2f29)] px-6 py-10 text-night shadow-[0_40px_90px_-50px_rgba(0,0,0,0.9)] sm:px-10 sm:py-12">
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
              <span className="blob -top-24 start-[8%] h-[280px] w-[280px] bg-accent/25" aria-hidden="true" />
              <span className="blob -bottom-28 end-[4%] h-[260px] w-[260px] bg-clay/15" aria-hidden="true" />
              <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="eyebrow eyebrow-host">
                    <span className="mono-index text-clay-bright">۰۵</span>
                    <span className="ticks-short" aria-hidden="true" />
                    <span>شروع همکاری</span>
                  </p>
                  <h2 className="display display-lg mt-4 max-w-[560px] text-paper-50">
                    {settings.ctaTitle}
                  </h2>
                  <p className="mt-3 max-w-[520px] text-[14.5px] leading-[1.95] text-night-muted">
                    {settings.ctaLead}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
                  <Link href="/start" className="btn btn-light">
                    شروع پروژه جدید
                    <ArrowLeft size={17} strokeWidth={1.5} />
                  </Link>
                  <Link href="/contact" className="btn btn-outline-light">
                    تماس مستقیم
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
