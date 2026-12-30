import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EMAIL_STATUS_LABELS, QUOTE_STATUS_LABELS, type EmailStatus, type QuoteStatus } from "@/lib/constants";
import type { SearchParams } from "@/lib/data/admin";
import { cn } from "@/lib/utils/cn";

export function AdminHeading({ title, text, back, children }: { title: string; text?: string; back?: { href: string; label: string }; children?: React.ReactNode }) {
  return (
    <div className="mb-7">
      {back ? <Link href={back.href} className="mb-3 inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-navy hover:text-fire"><ChevronLeft className="size-4" aria-hidden />{back.label}</Link> : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl break-words sm:text-3xl">{title}</h1>
          {text ? <p className="mt-1.5 max-w-2xl text-slate">{text}</p> : null}
        </div>
        {children ? <div className="flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </div>
  );
}

export function Panel({ title, action, className, children }: { title?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-lg border border-line bg-white p-5 sm:p-6", className)}>
      {title ? <div className="mb-5 flex items-center justify-between gap-4"><h2 className="text-lg">{title}</h2>{action}</div> : null}
      {children}
    </section>
  );
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="px-5 py-14 text-center">
      <Inbox className="mx-auto size-10 text-[#8a9ba8]" strokeWidth={1.5} aria-hidden />
      <h2 className="mt-4 text-lg">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-slate">{text}</p>
      {children ? <div className="mt-5">{children}</div> : null}
    </div>
  );
}

const TONES = {
  blue: "bg-[#e1edf8] text-[#0f4a7c]",
  amber: "bg-[#fdf0d5] text-[#7a4b00]",
  green: "bg-[#ddf3e6] text-[#175c39]",
  gray: "bg-[#e8edf1] text-[#41525e]",
  red: "bg-[#fbe4e4] text-[#97231f]",
} as const;
export function Badge({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return <span className={cn("inline-flex rounded px-2 py-1 text-xs font-semibold whitespace-nowrap", TONES[tone])}>{children}</span>;
}

const QUOTE_TONES: Record<QuoteStatus, keyof typeof TONES> = { new: "red", in_review: "amber", quote_sent: "blue", accepted: "blue", completed: "green", cancelled: "gray" };
export const QuoteBadge = ({ status }: { status: QuoteStatus }) => <Badge tone={QUOTE_TONES[status]}>{QUOTE_STATUS_LABELS[status]}</Badge>;

const EMAIL_TONES: Record<EmailStatus, keyof typeof TONES> = { pending: "gray", sent: "green", failed: "red", not_configured: "amber" };
export const EmailBadge = ({ status }: { status: EmailStatus }) => <Badge tone={EMAIL_TONES[status]}>{EMAIL_STATUS_LABELS[status]}</Badge>;

export function Pagination({ basePath, params, page, pageCount, total }: { basePath: string; params: SearchParams; page: number; pageCount: number; total: number }) {
  const href = (target: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (typeof value === "string" && value && key !== "page") query.set(key, value);
    if (target > 1) query.set("page", String(target));
    const search = query.toString();
    return search ? `${basePath}?${search}` : basePath;
  };
  const step = (target: number, label: string, icon: React.ReactNode, enabled: boolean) =>
    enabled ? <Link href={href(target)} aria-label={label} className={buttonVariants({ variant: "outline", size: "icon" })}>{icon}</Link> : <span aria-hidden className={cn(buttonVariants({ variant: "outline", size: "icon" }), "opacity-40")}>{icon}</span>;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4 border-t border-line px-5 py-4">
      <p className="text-sm text-slate">{total} {total === 1 ? "result" : "results"}, page {page} of {pageCount}</p>
      <div className="flex gap-2">
        {step(page - 1, "Previous page", <ChevronLeft className="size-5" />, page > 1)}
        {step(page + 1, "Next page", <ChevronRight className="size-5" />, page < pageCount)}
      </div>
    </nav>
  );
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-6">
      <div className="h-9 w-56 rounded bg-[#dbe4eb]" />
      <div className="h-14 rounded-lg bg-[#e4ebf0]" />
      <div className="h-96 rounded-lg bg-[#e4ebf0]" />
    </div>
  );
}
