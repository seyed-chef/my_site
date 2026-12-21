import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { isAdminRequest } from "@/lib/auth";
import { getSettings, getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "پنل مدیریت", template: "%s | پنل مدیریت" },
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdminRequest())) redirect("/admin/login");
  const settings = getSettings();
  const unread = (
    getDb().prepare("SELECT COUNT(*) AS c FROM messages WHERE read = 0").get() as { c: number }
  ).c;

  return (
    <AdminShell unreadMessages={unread} brandFa={settings.brandFa}>
      {children}
    </AdminShell>
  );
}
