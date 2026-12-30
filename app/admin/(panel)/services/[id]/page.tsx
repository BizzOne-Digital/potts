import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { AdminHeading } from "@/components/admin/parts";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { requireAdminPage } from "@/lib/auth/session";
import { getService } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const result = await getService((await params).id);
  if (!result) notFound();
  const { service, linkedProduct } = result;
  return (
    <>
      <AdminHeading title={service.name} back={{ href: "/admin/services", label: "All services" }}>
        <DeleteButton url={`/api/admin/services/${service.id}`} title="Delete this service?" text="It will be removed from the website. Existing quote requests are kept. To hide it temporarily, turn off Active instead." success="Service deleted." redirectTo="/admin/services" />
      </AdminHeading>
      <ServiceForm service={service} linkedProduct={linkedProduct} />
    </>
  );
}
