import { Check, Info, PackageCheck } from "lucide-react";
import { ButtonLink } from "@/components/common/ButtonLink";
import { SafeImage } from "@/components/common/SafeImage";
import { AccentBar } from "@/components/common/SectionHeading";
import { AVAILABILITY_LABELS, PRICING_TYPE_LABELS } from "@/lib/constants";
import { effectiveAvailability } from "@/lib/data/serialize";
import { quoteHref } from "@/lib/site";
import { resolveImage } from "@/lib/uploads/shared";
import { cn } from "@/lib/utils/cn";
import { formatMoney } from "@/lib/utils/format";
import type { ProductView, ServiceView } from "@/types";

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-fire" strokeWidth={2.75} aria-hidden /><span>{item}</span></li>
      ))}
    </ul>
  );
}

export function ServiceDetail({ service, product, index }: { service: ServiceView; product?: ProductView; index: number }) {
  const isQuote = service.pricingType === "quote" || service.priceCents === null;
  const isCard = service.requestType === "sd-card";
  const availability = product ? effectiveAvailability(product) : null;
  const photo = product?.images[0] ?? service.image;
  const compatibility = product?.compatibility.length ? product.compatibility : service.compatibility;

  return (
    <section id={service.slug} aria-labelledby={`${service.slug}-title`} className={cn("section", index % 2 ? "bg-mist" : "bg-white")}>
      <div className="container-site grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div className={cn("reveal lg:sticky lg:top-32", index % 2 && "lg:order-2")}>
          <div className="relative aspect-square overflow-hidden rounded-xl bg-deep shadow-card">
            <SafeImage src={resolveImage(photo)} alt={`${service.name} equipment`} fill loading={index === 0 ? "eager" : "lazy"} sizes="(min-width: 1024px) 600px, 92vw" quality={85} className="object-cover" />
          </div>
          {product && product.images.length > 1 ? (
            <ul className="mt-4 grid grid-cols-4 gap-3">
              {product.images.slice(1, 5).map((image, position) => (
                <li key={image} className="relative aspect-square overflow-hidden rounded-lg bg-deep">
                  <SafeImage src={resolveImage(image)} alt={`${product.title}, photo ${position + 2}`} fill sizes="150px" className="object-cover" />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div>
          <AccentBar />
          <h2 id={`${service.slug}-title`} className="text-title">{service.name}</h2>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            {isQuote ? (
              <span className="font-heading text-2xl font-extrabold text-navy">Request a Quote</span>
            ) : (
              <>
                {service.pricingType === "starting_from" ? <span className="text-slate">{PRICING_TYPE_LABELS.starting_from}</span> : null}
                <span className="font-heading text-3xl font-extrabold text-fire">{formatMoney(service.priceCents ?? 0)}</span>
              </>
            )}
            {availability ? <span className="ml-1 inline-flex items-center gap-1.5 text-sm font-semibold text-navy"><PackageCheck className="size-4" aria-hidden />{AVAILABILITY_LABELS[availability]}</span> : null}
          </p>
          <p className="mt-5 text-lg leading-relaxed whitespace-pre-line text-pretty">{service.description}</p>
          <div className="mt-8 space-y-8">
            {service.features.length ? <div><h3 className="mb-4 text-lg">What this covers</h3><CheckList items={service.features} /></div> : null}
            {service.includedItems.length ? <div><h3 className="mb-4 text-lg">What&apos;s included</h3><CheckList items={service.includedItems} /></div> : null}
            {compatibility.length ? (
              <div>
                <h3 className="mb-4 text-lg">Compatible models</h3>
                <ul className="flex flex-wrap gap-2.5">
                  {compatibility.map((model) => <li key={model} className="rounded-md border border-[#b6c6d3] bg-white px-3.5 py-2 text-[0.9375rem] font-semibold text-deep">{model}</li>)}
                </ul>
              </div>
            ) : null}
            {service.notice ? (
              <p className="flex gap-3 rounded-lg border border-[#c5d3de] bg-white p-4 leading-relaxed">
                <Info className="mt-0.5 size-5 shrink-0 text-navy" aria-hidden /><span>{service.notice}</span>
              </p>
            ) : null}
          </div>
          <ButtonLink href={quoteHref(service.slug)} size="lg" arrow className="mt-9 w-full sm:w-auto">
            {isCard ? "Request SD Card" : "Get a Quote"}<span className="sr-only"> for {service.name}</span>
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
