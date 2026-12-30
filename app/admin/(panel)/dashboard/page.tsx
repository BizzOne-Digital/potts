import { CircleAlert, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeading, Badge, EmptyState, Panel, QuoteBadge } from "@/components/admin/parts";
import { requireAdminPage } from "@/lib/auth/session";
import { getDashboard } from "@/lib/data/admin";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Dashboard" };
const linkClass = "text-sm font-semibold text-fire-dark underline-offset-4 hover:underline";

export default async function DashboardPage() {
  await requireAdminPage();
  const { stats, quotes, messages } = await getDashboard();
  const tiles = [
    { label: "New quote requests", value: stats.fresh, href: "/admin/quotes?status=new", alert: stats.fresh > 0 },
    { label: "Pending quotes", value: stats.pending, href: "/admin/quotes", note: "In review, sent or accepted" },
    { label: "Completed quotes", value: stats.completed, href: "/admin/quotes?status=completed" },
    { label: "Total quote requests", value: stats.total, href: "/admin/quotes" },
    { label: "Contact messages", value: stats.messages, href: "/admin/messages", note: `${stats.unread} unread` },
    { label: "Active services", value: stats.services, href: "/admin/services?status=active" },
  ];
  return (
    <>
      <AdminHeading title="Dashboard" text="Quote requests and messages from the website. Archived items are not counted." />
      {stats.emailFailures ? (
        <p className="mb-6 flex gap-3 rounded-lg border border-fire/40 bg-white p-4"><CircleAlert className="size-5 shrink-0 text-fire" aria-hidden />{stats.emailFailures} quote {stats.emailFailures === 1 ? "notification" : "notifications"} could not be emailed. The requests are saved in Quotes.</p>
      ) : null}
      {stats.pendingReviews ? (
        <p className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-line bg-white p-4"><Star className="size-5 shrink-0 text-fire" aria-hidden />{stats.pendingReviews} {stats.pendingReviews === 1 ? "review is" : "reviews are"} waiting for approval.<Link href="/admin/reviews?status=pending" className={linkClass}>Check reviews</Link></p>
      ) : null}
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {tiles.map((tile) => (
          <li key={tile.label}>
            <Link href={tile.href} className="flex h-full flex-col rounded-lg border border-line bg-white p-5 transition-shadow hover:shadow-card">
              <span className="text-sm font-medium text-slate">{tile.label}</span>
              <span className={cn("mt-1 font-heading text-3xl font-extrabold", tile.alert ? "text-fire" : "text-deep")}>{tile.value}</span>
              {tile.note ? <span className="mt-1 text-sm text-slate">{tile.note}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Recent quote requests" action={<Link href="/admin/quotes" className={linkClass}>View all</Link>}>
          {quotes.length ? (
            <ul className="divide-y divide-line">
              {quotes.map((quote) => (
                <li key={quote.id}>
                  <Link href={`/admin/quotes/${quote.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3.5 hover:bg-mist">
                    <span className="min-w-0"><span className="block truncate font-semibold text-deep">{quote.fullName}</span><span className="block text-sm text-slate">{quote.serviceName}, {quote.location}</span></span>
                    <span className="flex items-center gap-3"><span className="text-sm text-slate">{formatDate(quote.createdAt)}</span><QuoteBadge status={quote.status} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No quote requests yet" text="New requests from the website appear here." />}
        </Panel>
        <Panel title="Recent messages" action={<Link href="/admin/messages" className={linkClass}>View all</Link>}>
          {messages.length ? (
            <ul className="divide-y divide-line">
              {messages.map((message) => (
                <li key={message.id}>
                  <Link href={`/admin/messages/${message.id}`} className="flex items-center justify-between gap-4 py-3.5 hover:bg-mist">
                    <span className="min-w-0"><span className={cn("block truncate text-deep", !message.read && "font-semibold")}>{message.subject}</span><span className="block truncate text-sm text-slate">{message.fullName}, {formatDate(message.createdAt)}</span></span>
                    {!message.read ? <Badge tone="red">Unread</Badge> : null}
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No messages yet" text="Contact form messages appear here." />}
        </Panel>
      </div>
    </>
  );
}
