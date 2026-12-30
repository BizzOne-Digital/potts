import type { Metadata } from "next";
import { AdminHeading } from "@/components/admin/parts";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { requireAdminPage } from "@/lib/auth/session";
import { getServiceOptions } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Add service" };

export default async function NewServicePage() {
  await requireAdminPage();
  const services = await getServiceOptions();
  return (
    <>
      <AdminHeading title="Add service" back={{ href: "/admin/services", label: "All services" }} />
      <ServiceForm nextOrder={services.length + 1} />
    </>
  );
}
