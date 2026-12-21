import ServicesAdmin from "@/components/admin/ServicesAdmin";
import { listAllServices } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "خدمات" };

export default function AdminServicesPage() {
  const services = listAllServices();
  return <ServicesAdmin services={services} />;
}
