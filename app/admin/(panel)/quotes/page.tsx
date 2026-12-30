import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar } from "@/components/admin/FilterBar";
import { AdminHeading, EmptyState, Pagination, QuoteBadge } from "@/components/admin/parts";
import { buttonVariants } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { OTHER_SERVICE, QUOTE_STATUS_LABELS, QUOTE_STATUSES } from "@/lib/constants";
import { getServiceOptions, listQuotes, type SearchParams } from "@/lib/data/admin";
import { formatDate, formatMoney } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Quotes" };

export default async function QuotesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdminPage();
  const params = await searchParams;
  const [{ items, total, page, pageCount }, services] = await Promise.all([listQuotes(params), getServiceOptions()]);
  const exportQuery = new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[0] !== "page"));
  return (
    <>
      <AdminHeading title="Quote requests">
        <a href={`/api/admin/quotes/export?${exportQuery}`} download className={buttonVariants({ variant: "outline" })}><Download className="size-4" aria-hidden />Export CSV</a>
      </AdminHeading>
      <FilterBar
        placeholder="Search name, email, device or location"
        filters={[
          { name: "status", label: "Status", options: [{ value: "", label: "All statuses" }, ...QUOTE_STATUSES.map((value) => ({ value, label: QUOTE_STATUS_LABELS[value] }))] },
          { name: "service", label: "Service", options: [{ value: "", label: "All services" }, ...services, { value: OTHER_SERVICE.slug, label: OTHER_SERVICE.name }] },
          { name: "view", label: "View", options: [{ value: "", label: "Active list" }, { value: "archived", label: "Archive" }] },
        ]}
      />
      <div className="overflow-hidden rounded-lg border border-line bg-white">
        {items.length ? (
          <table className="w-full text-left max-md:block">
            <thead className="border-b border-line text-sm text-slate max-md:sr-only">
              <tr>{["Customer", "Service", "Location", "Received", "Price", "Status"].map((label) => <th key={label} scope="col" className="px-5 py-3 font-medium">{label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line max-md:block">
              {items.map((quote) => (
                <tr key={quote.id} className="relative hover:bg-mist max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-4 max-md:gap-y-1 max-md:px-5 max-md:py-4 [&>td]:md:px-5 [&>td]:md:py-4">
                  <td className="min-w-0">
                    <Link href={`/admin/quotes/${quote.id}`} className="block font-semibold break-words text-deep after:absolute after:inset-0">{quote.fullName}</Link>
                    <span className="text-sm text-slate">{quote.reference}</span>
                  </td>
                  <td className="max-md:col-span-2 max-md:row-start-2">{quote.serviceName}<span className="block text-sm break-words text-slate">{quote.device}</span></td>
                  <td className="text-[0.9375rem] max-md:col-start-1">{quote.location}</td>
                  <td className="text-[0.9375rem] whitespace-nowrap text-slate">{formatDate(quote.createdAt)}</td>
                  <td className="font-semibold max-md:empty:hidden">{quote.quotedPriceCents === null ? <span className="font-normal text-slate max-md:hidden">Not set</span> : formatMoney(quote.quotedPriceCents)}</td>
                  <td className="max-md:col-start-2 max-md:row-start-1 max-md:self-start"><QuoteBadge status={quote.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <EmptyState title="No quote requests found" text="Try a different search or filter. New requests from the website appear here." />}
        <Pagination basePath="/admin/quotes" params={params} page={page} pageCount={pageCount} total={total} />
      </div>
    </>
  );
}
