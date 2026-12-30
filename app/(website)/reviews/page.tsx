import { CtaBanner } from "@/components/common/CtaBanner";
import { PageHeader } from "@/components/common/PageHeader";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { Stars } from "@/components/reviews/Stars";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, getReviews } from "@/lib/data/public";

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("reviews");

export default async function ReviewsPage() {
  const [content, reviews] = await Promise.all([getPage("reviews"), getReviews()]);
  return (
    <>
      <PageHeader heading={content.heading} intro={content.intro} image={content.headerImage} crumb="Reviews" path="/reviews" />
      {reviews.items.length ? (
        <section className="section bg-mist" aria-labelledby="reviews-title">
          <div className="container-site">
            <h2 id="reviews-title" className="text-title">{content.listHeading}</h2>
            <p className="mt-4 flex flex-wrap items-center gap-3 text-lg"><Stars rating={reviews.average} className="[&_svg]:size-6" /><span><strong className="text-deep">{reviews.average.toFixed(1)}</strong> from {reviews.count} {reviews.count === 1 ? "review" : "reviews"}</span></p>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.items.map((review) => <li key={review.id}><ReviewCard review={review} /></li>)}
            </ul>
          </div>
        </section>
      ) : null}
      <section id="write-a-review" className="section bg-white">
        <div className="container-site">
          <div className="max-w-3xl">
            <h2 className="text-title">{content.formHeading}</h2>
            <p className="mt-3 mb-8 text-lg leading-relaxed text-slate">{content.formText}</p>
            <ReviewForm successText={content.successText} />
          </div>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
