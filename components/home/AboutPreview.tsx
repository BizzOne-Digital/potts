import { ButtonLink } from "@/components/common/ButtonLink";
import { SafeImage } from "@/components/common/SafeImage";
import { SectionHeading } from "@/components/common/SectionHeading";
import type { PageData } from "@/lib/content/definitions";
import { resolveImage } from "@/lib/uploads/shared";

export function AboutPreview({ content }: { content: PageData<"home"> }) {
  return (
    <section className="section bg-mist">
      <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="reveal relative aspect-[5/3] overflow-hidden rounded-xl bg-deep shadow-card">
          <SafeImage src={resolveImage(content.aboutImage)} alt="Radio programming workstation with a laptop, a Uniden handheld scanner, and a Uniden base station scanner" fill sizes="(min-width: 1024px) 600px, 92vw" quality={85} className="object-cover" />
        </div>
        <div>
          <SectionHeading title={content.aboutHeading} />
          <p className="mt-5 text-lg leading-relaxed text-pretty">{content.aboutText}</p>
          <ButtonLink href="/about" size="lg" arrow className="mt-8">{content.aboutButton}</ButtonLink>
        </div>
      </div>
    </section>
  );
}
