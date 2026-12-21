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
        className="flex h-full flex-col overflow-hidden rounded-[16px] border border-[rgba(238,242,247,0.1)] bg-ink-850 p-3 transition-[border-color,transform] duration-200 hover:border-[rgba(238,242,247,0.3)] sm:p-4"
        style={{ transitionTimingFunction: "var(--ease)" }}
      >
        <ProjectVisual variant={project.visual} />

        <div className="flex flex-1 flex-col items-start px-1 pb-1 pt-4 sm:px-2">
          <div className="flex w-full items-center justify-between gap-3">
            {project.needsConfirmation ? (
              <span className="tag !border-warn/35 !text-warn">نیازمند تأیید</span>
            ) : (
              <span className="tag">{project.status}</span>
            )}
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
            <ArrowLeft size={15} strokeWidth={1.5} />
          </span>
        </div>
      </Link>
    </article>
  );
}
