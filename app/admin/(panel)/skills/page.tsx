import SkillsAdmin from "@/components/admin/SkillsAdmin";
import { listAllProjects, listAllSkills } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "مهارت‌ها" };

export default function AdminSkillsPage() {
  const skills = listAllSkills();
  const projects = listAllProjects().map((p) => ({ slug: p.slug, title: p.title }));
  return <SkillsAdmin skills={skills} projects={projects} />;
}
