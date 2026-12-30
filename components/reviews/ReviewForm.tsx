"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import { FormError, FormSuccess, Honeypot } from "@/components/common/FormParts";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { useSubmission } from "@/hooks/useSubmission";
import { cn } from "@/lib/utils/cn";

const loadSchema = () => import("@/lib/validation/public").then((module) => module.reviewSchema);

function RatingInput({ error }: { error?: string }) {
  const [rating, setRating] = useState(0);
  return (
    <div className="sm:col-span-2">
      <p id="review-rating-label" className="mb-1.5 text-[0.9375rem] font-semibold text-deep">Your rating<span className="text-fire" aria-hidden> *</span></p>
      <div role="radiogroup" tabIndex={-1} aria-labelledby="review-rating-label" aria-required aria-invalid={error ? true : undefined} aria-describedby={error ? "review-rating-error" : undefined} className="-ml-1.5 flex w-fit rounded-md">
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} className="relative grid size-11 cursor-pointer place-items-center rounded-md has-focus-visible:outline-3 has-focus-visible:outline-[#2f7fc4]">
            <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="absolute inset-0 cursor-pointer opacity-0" />
            <Star aria-hidden className={cn("size-8 transition-colors", value <= rating ? "fill-fire text-fire" : "text-[#7a8b98]")} strokeWidth={1.6} />
            <span className="sr-only">{value} {value === 1 ? "star" : "stars"}</span>
          </label>
        ))}
      </div>
      {error ? <p id="review-rating-error" className="mt-1.5 text-sm font-medium text-fire-dark">{error}</p> : null}
    </div>
  );
}

export function ReviewForm({ successText }: { successText: string }) {
  const { errors, formError, pending, result, submit, reset } = useSubmission<{ success: true }>({ endpoint: "/api/reviews", loadSchema });

  if (result) return <FormSuccess title="Thank you for your review" text={successText} onReset={reset} resetLabel="Write another review" />;

  return (
    <form
      noValidate
      className="relative grid gap-5 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(event.currentTarget, Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Honeypot />
      <p className="text-sm text-slate sm:col-span-2">Fields marked <span className="font-semibold text-fire">*</span> are required.</p>
      <RatingInput error={errors.rating} />
      <Field id="review-text" label="Your review" required error={errors.text} className="sm:col-span-2">
        {(props) => <Textarea {...props} name="text" rows={5} maxLength={1500} />}
      </Field>
      <Field id="review-name" label="Name" required hint="Shown with your review" error={errors.name}>
        {(props) => <Input {...props} name="name" autoComplete="name" maxLength={80} />}
      </Field>
      <Field id="review-location" label="City and state" optional hint="Shown with your review" error={errors.location}>
        {(props) => <Input {...props} name="location" maxLength={80} />}
      </Field>
      <Field id="review-email" label="Email address" required hint="Never published. Used only to confirm your order." error={errors.email} className="sm:col-span-2">
        {(props) => <Input {...props} name="email" type="email" autoComplete="email" maxLength={254} />}
      </Field>
      <div className="space-y-5 sm:col-span-2">
        <FormError message={formError} />
        <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto">{pending ? "Sending" : "Submit Review"}</Button>
      </div>
    </form>
  );
}
