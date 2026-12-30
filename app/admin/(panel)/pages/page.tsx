import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/parts";
import { requireAdminPage } from "@/lib/auth/session";
import { PAGE_KEYS, pageDefinitions } from "@/lib/content/definitions";

export const metadata: Metadata = { title: "Pages" };

export default async function PagesIndex() {
  await requireAdminPage();
  return (
    <>
      <AdminHeading title="Pages" text="Edit headings, text, images and search engine details." />
      <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
        {PAGE_KEYS.map((key) => (
          <li key={key}>
            <Link href={`/admin/pages/${key}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-mist">
              <span><span className="block font-semibold text-deep">{pageDefinitions[key].label}</span><span className="text-sm text-slate">{pageDefinitions[key].path ?? "Shown across the website"}</span></span>
              <ChevronRight className="size-5 text-slate" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
