import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SafeImage } from "@/components/common/SafeImage";
import { quoteHref } from "@/lib/site";
import { resolveImage } from "@/lib/uploads/shared";
import { cn } from "@/lib/utils/cn";
import { formatMoney, formatPrice } from "@/lib/utils/format";
import type { ServiceView } from "@/types";

export function ServiceCard({ service }: { service: ServiceView }) {
  const isQuote = service.pricingType === "quote" || service.priceCents === null;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift focus-within:shadow-lift">
      <div className="relative aspect-square overflow-hidden bg-deep">
        <SafeImage src={resolveImage(service.image)} alt={`${service.name} equipment`} fill sizes="(min-width: 1280px) 290px, (min-width: 640px) 46vw, 92vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
      </div>
      <div className="flex flex-1 flex-col p-5 xl:p-6">
        <h3 className="text-xl leading-snug">{service.name}</h3>
        <p className="mt-2 leading-relaxed text-slate">{service.shortDescription}</p>
        <p className={cn("mt-4 font-heading text-xl font-extrabold", isQuote ? "text-navy" : "text-fire")}>
          {service.pricingType === "starting_from" && service.priceCents !== null ? (
            <><span className="sr-only">Starting </span>From {formatMoney(service.priceCents)}</>
          ) : isQuote ? "Custom pricing" : formatPrice(service.pricingType, service.priceCents)}
        </p>
        <div className="mt-auto pt-5">
          <Link
            href={isQuote ? quoteHref(service.slug) : `/services#${service.slug}`}
            className="inline-flex min-h-11 items-center gap-2 font-heading font-bold text-deep transition-colors after:absolute after:inset-0 group-hover:text-fire"
          >
            {isQuote ? "Get a Quote" : "Learn More"}
            <span className="sr-only"> about {service.name}</span>
            <ArrowRight className="size-4.5 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
