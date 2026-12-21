import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { adminLoginConfigured, isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ورود مدیر",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAdminRequest()) redirect("/admin");
  const configured = adminLoginConfigured();

  return (
    <div className="theme-admin flex min-h-screen flex-col items-center justify-center bg-paper-100 px-5 py-10">
      <LoginForm configured={configured} />
      <Link href="/" className="mt-6 text-[13px] text-muted hover:text-body">
        بازگشت به وب‌سایت
      </Link>
    </div>
  );
}
