import type { Metadata } from "next";
import { FilterBar } from "@/components/admin/FilterBar";
import { ItemList } from "@/components/admin/ItemList";
import { AdminHeading, Badge, EmptyState, Pagination } from "@/components/admin/parts";
import { ButtonLink } from "@/components/common/ButtonLink";
import { requireAdminPage } from "@/lib/auth/session";
import { listServices, type SearchParams } from "@/lib/data/admin";
import { formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdminPage();
  const params = await searchParams;
  const { items, total, page, pageCount } = await listServices(params);
  return (
    <>
      <AdminHeading title="Services" text="Shown on the homepage, Services page and quote form."><ButtonLink href="/admin/services/new">Add service</ButtonLink></AdminHeading>
      <FilterBar placeholder="Search services" filters={[{ name: "status", label: "Status", options: [{ value: "", label: "All services" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }] }]} />
      <div className="overflow-hidden rounded-lg border border-line bg-white">
        {items.length ? (
          <ItemList
            basePath="/admin/services"
            items={items.map((service) => ({
              id: service.id, title: service.name, image: service.image, detail: `Order ${service.order}`, price: formatPrice(service.pricingType, service.priceCents),
              badges: <><Badge tone={service.active ? "green" : "gray"}>{service.active ? "Active" : "Inactive"}</Badge>{service.featured ? <Badge tone="blue">Featured</Badge> : null}</>,
            }))}
          />
        ) : <EmptyState title="No services found" text="Add a service or change your search." />}
        <Pagination basePath="/admin/services" params={params} page={page} pageCount={pageCount} total={total} />
      </div>
    </>
  );
}
