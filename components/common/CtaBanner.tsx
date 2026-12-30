import { getPage } from "@/lib/data/public";
import { quoteHref } from "@/lib/site";
import { ButtonLink } from "./ButtonLink";
import { RadioWaves } from "./RadioWaves";

export async function CtaBanner() {
  const content = await getPage("shared");
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <RadioWaves className="absolute -bottom-px right-[-6rem] -z-10 w-[40rem] max-w-none" />
      <div className="container-site flex flex-col items-start justify-between gap-7 py-14 md:flex-row md:items-center lg:py-16">
        <div className="max-w-2xl">
          <h2 className="text-title text-white">{content.ctaHeading}</h2>
          <p className="mt-2.5 text-lg text-[#dbe5ed]">{content.ctaText}</p>
        </div>
        <ButtonLink href={quoteHref()} size="lg" arrow className="w-full shrink-0 sm:w-auto">{content.ctaButton}</ButtonLink>
      </div>
    </section>
  );
}
