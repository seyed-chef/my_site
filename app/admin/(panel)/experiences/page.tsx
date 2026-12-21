import ExperiencesAdmin from "@/components/admin/ExperiencesAdmin";
import { listAllProjects, listExperiences } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "تجربه‌ها" };

export default function AdminExperiencesPage() {
  const experiences = listExperiences();
  const projects = listAllProjects().map((p) => ({ slug: p.slug, title: p.title }));
  return <ExperiencesAdmin experiences={experiences} projects={projects} />;
}
