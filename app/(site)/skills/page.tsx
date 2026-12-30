import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import SkillsHands from "@/components/site/SkillsHands";
import { getSettings, listPublicProjects, listPublicSkills } from "@/lib/db";
import { skillCategories, skillLevels } from "@/lib/seed";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "مهارت‌ها و تخصص‌ها",
  description:
    "ده مهارت واقعی سید حسین شفائی روی دو دست: دست فنی و دست خلاق. روی هر انگشت بروید یا ضربه بزنید تا هنر، سطح تجربه و پروژه مرتبط را ببینید.",
  path: "/skills",
});

export default function SkillsPage() {
  const skills = listPublicSkills();
  const settings = getSettings();
  const projects = listPublicProjects().map((p) => ({ slug: p.slug, title: p.title }));

  return (
    <>
      <PageHero
        index="۰۲"
        label="مهارت‌ها و تخصص‌ها"
        title="ده انگشت، ده مهارت؛ از هر انگشت یک هنر"
      />

      <SkillsHands
        skills={skills}
        categories={skillCategories}
        levels={skillLevels}
        projects={projects}
        title={settings.skillsTitle}
      />
    </>
  );
}
