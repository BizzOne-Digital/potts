import { SafeImage } from "@/components/common/SafeImage";
import { SectionHeading } from "@/components/common/SectionHeading";
import type { PageData } from "@/lib/content/definitions";
import { resolveImage } from "@/lib/uploads/shared";

export function Story({ content }: { content: PageData<"about"> }) {
  return (
    <section className="section bg-white">
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <SectionHeading title={content.storyHeading} />
          <blockquote className="mt-6 text-lg leading-[1.75] whitespace-pre-line text-pretty sm:text-xl sm:leading-[1.7]">{content.storyText}</blockquote>
          <p className="mt-6 font-heading font-extrabold text-deep">{content.storySignature}</p>
        </div>
        <div className="reveal relative aspect-[4/3] overflow-hidden rounded-xl bg-deep shadow-card lg:aspect-[4/5]">
          <SafeImage src={resolveImage(content.storyImage)} alt="Handheld radio scanner on a workbench" fill loading="eager" sizes="(min-width: 1024px) 520px, 92vw" quality={85} className="object-cover" />
        </div>
      </div>
    </section>
  );
}
