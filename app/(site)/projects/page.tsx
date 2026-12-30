import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import ProjectCard from "@/components/site/ProjectCard";
import Reveal from "@/components/site/Reveal";
import { listPublicProjects } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "نمونه‌کارها و پروژه‌ها",
  description:
    "نمونه‌کارهای سید حسین شفائی با Case Study کامل: هدف، مسئله، راه‌حل، معماری فنی و امکانات.",
  path: "/projects",
});

export default function ProjectsPage() {
  const projects = listPublicProjects();

  return (
    <>
      <PageHero
        index="۰۳"
        label="نمونه‌کارها"
        title="پروژه‌ها را با جزئیات بررسی کنید، نه فقط با یک تصویر"
      />

      <section className="section-tight">
        <div className="container-page">
          {projects.length ? (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {projects.map((p, i) => (
                <Reveal key={p.id} className="min-w-0 h-full" delay={i * 60}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-[14px] border border-dashed border-[rgba(238,242,247,0.2)] bg-ink-850 px-6 py-14 text-center text-muted">
              هنوز پروژه‌ای منتشر نشده است.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
