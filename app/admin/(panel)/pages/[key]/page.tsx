import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageContentForm } from "@/components/admin/PageContentForm";
import { AdminHeading } from "@/components/admin/parts";
import { buttonVariants } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { isPageKey, pageDefinitions, pageFields } from "@/lib/content/definitions";
import { getEditablePage } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Edit page" };

export default async function EditPage({ params }: { params: Promise<{ key: string }> }) {
  await requireAdminPage();
  const { key } = await params;
  if (!isPageKey(key)) notFound();
  const { label, path } = pageDefinitions[key];
  return (
    <>
      <AdminHeading title={label} back={{ href: "/admin/pages", label: "All pages" }}>
        {path ? <a href={path} target="_blank" rel="noopener" className={buttonVariants({ variant: "outline" })}>View page</a> : null}
      </AdminHeading>
      <PageContentForm pageKey={key} fields={pageFields(key)} values={await getEditablePage(key)} />
    </>
  );
}
