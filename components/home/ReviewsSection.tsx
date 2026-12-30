import { ButtonLink } from "@/components/common/ButtonLink";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import type { PageData } from "@/lib/content/definitions";
import type { ReviewSummary } from "@/types";

export function ReviewsSection({ content, reviews }: { content: PageData<"home">; reviews: ReviewSummary }) {
  const latest = reviews.items.slice(0, 3);
  return (
    <section className="section bg-mist">
      <div className="container-site">
        <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <SectionHeading title={content.reviewsHeading} text={latest.length ? content.reviewsText : content.reviewsEmptyText} />
          <div className="flex shrink-0 flex-wrap gap-3.5">
            {latest.length ? <ButtonLink href="/reviews" size="lg" variant="outline">Read All Reviews</ButtonLink> : null}
            <ButtonLink href="/reviews#write-a-review" size="lg">Write a Review</ButtonLink>
          </div>
        </div>
        {latest.length ? (
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latest.map((review) => <li key={review.id}><ReviewCard review={review} clamp /></li>)}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
