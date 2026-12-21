import ContentAdmin from "@/components/admin/ContentAdmin";
import { getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "محتوای سایت" };

export default function AdminContentPage() {
  return <ContentAdmin settings={getSettings()} />;
}
