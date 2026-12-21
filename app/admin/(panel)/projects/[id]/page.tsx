import { notFound } from "next/navigation";
import ProjectForm from "@/components/admin/ProjectForm";
import { getProjectById } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "ویرایش پروژه" };

type Ctx = { params: Promise<{ id: string }> };

export default async function AdminEditProjectPage({ params }: Ctx) {
  const { id } = await params;
  const project = getProjectById(Number(id));
  if (!project) notFound();
  return <ProjectForm initial={project} />;
}
