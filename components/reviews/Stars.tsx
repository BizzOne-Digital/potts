import { Star } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className={cn("flex gap-0.5 [&_svg]:size-5", className)}>
      {[1, 2, 3, 4, 5].map((value) => <Star key={value} aria-hidden className={value <= Math.round(rating) ? "fill-fire text-fire" : "text-[#a9b8c4]"} />)}
    </span>
  );
}
