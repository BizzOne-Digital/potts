import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { AdminHeading } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdminPage } from "@/lib/auth/session";
import { getProduct, getServiceOptions } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const [product, services] = await Promise.all([getProduct(id), getServiceOptions()]);
  if (!product) notFound();
  return (
    <>
      <AdminHeading title={product.title} back={{ href: "/admin/products", label: "All products" }}>
        <DeleteButton url={`/api/admin/products/${product.id}`} title="Delete this product?" text="The product and its uploaded images will be permanently deleted. To hide it temporarily, turn off Published instead." success="Product deleted." redirectTo="/admin/products" />
      </AdminHeading>
      <ProductForm product={product} services={services} />
    </>
  );
}
