import type { Metadata } from "next";
import { FilterBar } from "@/components/admin/FilterBar";
import { AdminHeading, Badge, EmptyState, Pagination } from "@/components/admin/parts";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { Stars } from "@/components/reviews/Stars";
import { requireAdminPage } from "@/lib/auth/session";
import { REVIEW_STATUS_LABELS, REVIEW_STATUSES } from "@/lib/constants";
import { listReviews, type SearchParams } from "@/lib/data/admin";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Reviews" };
const TONES = { pending: "red", published: "green", hidden: "gray" } as const;

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdminPage();
  const params = await searchParams;
  const { items, total, page, pageCount } = await listReviews(params);
  return (
    <>
      <AdminHeading title="Reviews" text="Customers submit reviews on the website. Nothing appears publicly until you publish it. Hide spam and reviews that are not from customers, not honest criticism." />
      <FilterBar
        placeholder="Search name, email or review"
        filters={[{ name: "status", label: "Status", options: [{ value: "", label: "All reviews" }, ...REVIEW_STATUSES.map((value) => ({ value, label: REVIEW_STATUS_LABELS[value] }))] }]}
      />
      <div className="overflow-hidden rounded-lg border border-line bg-white">
        {items.length ? (
          <ul className="divide-y divide-line">
            {items.map((review) => (
              <li key={review.id} className="space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><Stars rating={review.rating} /><Badge tone={TONES[review.status]}>{REVIEW_STATUS_LABELS[review.status]}</Badge><span className="text-sm text-slate">{formatDate(review.createdAt)}</span></div>
                <p className="max-w-3xl leading-relaxed break-words whitespace-pre-line">{review.text}</p>
                <p className="text-sm break-words text-slate"><strong className="text-deep">{review.name}</strong>{review.location ? `, ${review.location}` : ""} &middot; <a href={`mailto:${review.email}`} className="font-medium break-all text-fire-dark underline underline-offset-4">{review.email}</a> (not published)</p>
                <ReviewActions id={review.id} status={review.status} name={review.name} />
              </li>
            ))}
          </ul>
        ) : <EmptyState title="No reviews found" text="Reviews submitted on the website appear here for approval." />}
        <Pagination basePath="/admin/reviews" params={params} page={page} pageCount={pageCount} total={total} />
      </div>
    </>
  );
}
