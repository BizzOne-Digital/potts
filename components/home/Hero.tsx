import { getImageProps } from "next/image";
import { ButtonLink } from "@/components/common/ButtonLink";
import { AccentBar } from "@/components/common/SectionHeading";
import type { PageData } from "@/lib/content/definitions";
import { quoteHref } from "@/lib/site";
import { resolveImage } from "@/lib/uploads/shared";

export function Hero({ content }: { content: PageData<"home"> }) {
  const common = { alt: "Uniden SDS150 handheld scanner, Uniden SDS200 base station scanner, and Unication G5+ pager", sizes: "100vw", quality: 85 };
  const { props: desktop } = getImageProps({ ...common, src: resolveImage(content.heroImageDesktop), width: 2400, height: 1350 });
  const { props: mobile } = getImageProps({ ...common, src: resolveImage(content.heroImageMobile), width: 1080, height: 1600 });

  return (
    <section className="relative isolate overflow-hidden bg-[#010b1f] pb-[109vw] sm:bg-[#011225] sm:pb-[57vw] lg:pb-0">
      <picture>
        <source media="(min-width: 40rem)" srcSet={desktop.srcSet} sizes="100vw" width={2400} height={1350} />
        {/* Art direction needs a picture element. The alt text comes from getImageProps. */}
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img
          {...mobile}
          loading="eager"
          fetchPriority="high"
          className="absolute inset-x-0 bottom-0 -z-10 aspect-[27/40] h-auto w-full object-cover [mask-image:linear-gradient(to_bottom,transparent,black_28%)] sm:aspect-video lg:inset-y-0 lg:right-0 lg:left-auto lg:h-full lg:w-auto lg:max-w-none lg:[mask-image:linear-gradient(to_right,transparent,black_34%)]"
        />
      </picture>
      <div className="container-site flex pt-12 sm:pt-16 lg:min-h-[min(52vw,50rem)] lg:items-center lg:py-16">
        <div className="enter w-full lg:max-w-[43%]">
          <AccentBar className="mb-6 w-20" />
          <h1 className="text-display text-white sm:max-w-2xl">{content.heroHeading}</h1>
          <p className="mt-5 max-w-[30rem] text-lg leading-relaxed text-[#e3ebf1] text-pretty xl:text-xl xl:leading-relaxed">{content.heroText}</p>
          <div className="mt-8 flex flex-col gap-3.5 min-[420px]:flex-row min-[420px]:flex-wrap">
            <ButtonLink href={quoteHref()} size="lg" arrow>{content.heroPrimaryLabel}</ButtonLink>
            <ButtonLink href="/services" size="lg" variant="outlineLight">{content.heroSecondaryLabel}</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
