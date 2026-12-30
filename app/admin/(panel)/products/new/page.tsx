import type { Metadata } from "next";
import { AdminHeading } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdminPage } from "@/lib/auth/session";
import { getServiceOptions } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireAdminPage();
  return (
    <>
      <AdminHeading title="Add product" back={{ href: "/admin/products", label: "All products" }} />
      <ProductForm services={await getServiceOptions()} />
    </>
  );
}
