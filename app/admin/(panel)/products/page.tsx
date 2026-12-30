import type { Metadata } from "next";
import { FilterBar } from "@/components/admin/FilterBar";
import { ItemList } from "@/components/admin/ItemList";
import { AdminHeading, Badge, EmptyState, Pagination } from "@/components/admin/parts";
import { ButtonLink } from "@/components/common/ButtonLink";
import { requireAdminPage } from "@/lib/auth/session";
import { AVAILABILITY_LABELS } from "@/lib/constants";
import { listProducts, type SearchParams } from "@/lib/data/admin";
import { effectiveAvailability } from "@/lib/data/serialize";
import { formatMoney } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdminPage();
  const params = await searchParams;
  const { items, total, page, pageCount } = await listProducts(params);
  return (
    <>
      <AdminHeading title="Products" text="Physical items such as the pre-programmed SD card. Link a product to a service to show it on the website."><ButtonLink href="/admin/products/new">Add product</ButtonLink></AdminHeading>
      <FilterBar placeholder="Search products" filters={[{ name: "status", label: "Status", options: [{ value: "", label: "All products" }, { value: "published", label: "Published" }, { value: "unpublished", label: "Unpublished" }] }]} />
      <div className="overflow-hidden rounded-lg border border-line bg-white">
        {items.length ? (
          <ItemList
            basePath="/admin/products"
            items={items.map((product) => ({
              id: product.id, title: product.title, image: product.images[0] ?? "", price: formatMoney(product.priceCents),
              detail: `${AVAILABILITY_LABELS[effectiveAvailability(product)]}${product.stockQuantity === null ? "" : `, ${product.stockQuantity} in stock`}`,
              badges: <Badge tone={product.published ? "green" : "gray"}>{product.published ? "Published" : "Unpublished"}</Badge>,
            }))}
          />
        ) : <EmptyState title="No products found" text="Add a product or change your search." />}
        <Pagination basePath="/admin/products" params={params} page={page} pageCount={pageCount} total={total} />
      </div>
    </>
  );
}
