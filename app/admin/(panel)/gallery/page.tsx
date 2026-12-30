import type { Metadata } from "next";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { AdminHeading } from "@/components/admin/parts";
import { requireAdminPage } from "@/lib/auth/session";
import { listGallery } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryPage() {
  await requireAdminPage();
  return (
    <>
      <AdminHeading title="Gallery" text="Published images appear in a gallery section on the About page." />
      <GalleryManager images={await listGallery()} />
    </>
  );
}
