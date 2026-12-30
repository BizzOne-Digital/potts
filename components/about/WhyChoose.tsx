import { Check } from "lucide-react";
import { ButtonLink } from "@/components/common/ButtonLink";
import { SectionHeading } from "@/components/common/SectionHeading";
import { UsaIcon } from "@/components/common/UsaIcon";
import type { PageData } from "@/lib/content/definitions";
import { quoteHref } from "@/lib/site";
import { lines } from "@/lib/utils/format";

export function WhyChoose({ content }: { content: PageData<"about"> }) {
  return (
    <section className="section bg-deep">
      <div className="container-site grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading title={content.whyHeading} light />
          <ul className="mt-7 divide-y divide-white/15">
            {lines(content.whyItems).map((item) => (
              <li key={item} className="flex gap-4 py-4 text-lg text-white"><Check className="mt-1 size-5 shrink-0 text-[#f08a8a]" strokeWidth={3} aria-hidden />{item}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-center">
          <UsaIcon className="w-full max-w-xs text-[#6fa3d4]" strokeWidth={0.4} />
          <h2 className="mt-8 text-title text-white">{content.nationwideHeading}</h2>
          <p className="mt-3 text-lg leading-relaxed text-[#dbe5ed] text-pretty">{content.nationwideText}</p>
          <ButtonLink href={quoteHref()} size="lg" variant="outlineLight" arrow className="mt-7 self-start">Request a Quote</ButtonLink>
        </div>
      </div>
    </section>
  );
}
