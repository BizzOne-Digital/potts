import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar } from "@/components/admin/FilterBar";
import { AdminHeading, Badge, EmptyState, Pagination } from "@/components/admin/parts";
import { requireAdminPage } from "@/lib/auth/session";
import { listMessages, type SearchParams } from "@/lib/data/admin";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdminPage();
  const params = await searchParams;
  const { items, total, page, pageCount } = await listMessages(params);
  return (
    <>
      <AdminHeading title="Messages" />
      <FilterBar
        placeholder="Search name, email or message"
        filters={[
          { name: "read", label: "Read status", options: [{ value: "", label: "Read and unread" }, { value: "unread", label: "Unread" }, { value: "read", label: "Read" }] },
          { name: "view", label: "View", options: [{ value: "", label: "Inbox" }, { value: "archived", label: "Archive" }] },
        ]}
      />
      <div className="overflow-hidden rounded-lg border border-line bg-white">
        {items.length ? (
          <ul className="divide-y divide-line">
            {items.map((message) => (
              <li key={message.id}>
                <Link href={`/admin/messages/${message.id}`} className="grid gap-1 px-5 py-4 hover:bg-mist sm:grid-cols-[13rem_1fr_auto] sm:items-center sm:gap-5">
                  <span className={cn("truncate text-deep", !message.read && "font-bold")}>{message.fullName}</span>
                  <span className="min-w-0"><span className={cn("block truncate text-deep", !message.read && "font-bold")}>{message.subject}</span><span className="block truncate text-sm text-slate">{message.message}</span></span>
                  <span className="flex items-center gap-3 text-sm whitespace-nowrap text-slate">{!message.read ? <Badge tone="red">Unread</Badge> : null}{formatDate(message.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="No messages found" text="Try a different search or filter. Contact form messages appear here." />}
        <Pagination basePath="/admin/messages" params={params} page={page} pageCount={pageCount} total={total} />
      </div>
    </>
  );
}
