import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProjectVisual from "./ProjectVisual";
import type { Project } from "@/lib/types";
import { projectCategories } from "@/lib/seed";
import { formatNumberFa } from "@/lib/utils";

export function categoryLabel(id: string): string {
  return projectCategories.find((c) => c.id === id)?.label ?? id;
}

export default function ProjectCard({ project }: { project: Project }) {
  const tagsShown = project.tech.slice(0, 4);
  const extraTech = project.tech.length - tagsShown.length;

  return (
    <article className="group h-full">
      <Link
        href={`/projects/${project.slug}`}
        className="card-hover flex h-full flex-col overflow-hidden rounded-[18px] border border-[rgba(238,242,247,0.1)] bg-[linear-gradient(180deg,rgba(20,38,34,0.85),rgba(12,25,23,0.95))] p-3 sm:p-4"
      >
        <div className="relative overflow-hidden rounded-[14px]">
          <ProjectVisual variant={project.visual} alt={`پیش‌نمایش ${project.title}`} />
        </div>

        <div className="flex flex-1 flex-col items-start px-1 pb-1 pt-5 sm:px-2">
          <div className="flex w-full items-center justify-between gap-3">
            <span className="tag !gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
              {project.status}
            </span>
            {project.year ? <span className="mono-index text-muted">{project.year}</span> : null}
          </div>

          <h3 className="mt-3 display display-md text-body">{project.title}</h3>
          <p className="mt-2.5 max-w-[54ch] text-[14px] leading-[1.95] text-muted">
            {project.summary}
          </p>

          {project.tech.length ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {tagsShown.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
              {extraTech > 0 ? (
                <span className="tag">+{formatNumberFa(extraTech)}</span>
              ) : null}
            </div>
          ) : null}

          <span className="link-underline mt-5">
            مشاهده Case Study
            <ArrowLeft
              size={15}
              strokeWidth={1.5}
              className="transition-transform duration-200 group-hover:-translate-x-1"
            />
          </span>
        </div>
      </Link>
    </article>
  );
}
