import ProjectForm from "@/components/admin/ProjectForm";

export const metadata = { title: "افزودن پروژه" };

export default function AdminNewProjectPage() {
  return <ProjectForm initial={null} />;
}
