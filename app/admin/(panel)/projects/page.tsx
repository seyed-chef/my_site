import ProjectsAdmin from "@/components/admin/ProjectsAdmin";
import { listAllProjects } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "پروژه‌ها" };

export default function AdminProjectsPage() {
  const projects = listAllProjects();
  return <ProjectsAdmin projects={projects} />;
}
