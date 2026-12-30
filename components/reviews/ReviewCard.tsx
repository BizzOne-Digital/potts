import type { PublicReview } from "@/types";
import { Stars } from "./Stars";

export function ReviewCard({ review, clamp }: { review: PublicReview; clamp?: boolean }) {
  return (
    <figure className="flex h-full flex-col rounded-xl border border-line bg-white p-6 shadow-card sm:p-7">
      <Stars rating={review.rating} />
      <blockquote className="mt-4 grow leading-relaxed break-words whitespace-pre-line"><p className={clamp ? "line-clamp-6" : undefined}>{review.text}</p></blockquote>
      <figcaption className="mt-5 border-t border-line pt-4">
        <span className="block font-heading font-extrabold break-words text-deep">{review.name}</span>
        {review.location ? <span className="block text-sm break-words text-slate">{review.location}</span> : null}
      </figcaption>
    </figure>
  );
}
