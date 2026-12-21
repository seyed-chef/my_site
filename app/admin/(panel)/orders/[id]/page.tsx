import { notFound } from "next/navigation";
import OrderDetail from "@/components/admin/OrderDetail";
import { getOrder, listOrderFiles, listPromptVersions } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "جزئیات سفارش" };

type Ctx = { params: Promise<{ id: string }> };

export default async function AdminOrderPage({ params }: Ctx) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) notFound();

  const files = listOrderFiles(id);
  const prompts = listPromptVersions(id);

  return <OrderDetail order={order} files={files} prompts={prompts} />;
}
