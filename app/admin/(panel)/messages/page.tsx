import MessagesAdmin from "@/components/admin/MessagesAdmin";
import { listMessages } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "پیام‌ها" };

export default function AdminMessagesPage() {
  const messages = listMessages();
  return <MessagesAdmin messages={messages} />;
}
