import { SafeImage } from "@/components/common/SafeImage";
import { SectionHeading } from "@/components/common/SectionHeading";
import type { PageData } from "@/lib/content/definitions";
import { resolveImage } from "@/lib/uploads/shared";

export function FireExperience({ content }: { content: PageData<"about"> }) {
  return (
    <section className="section bg-mist">
      <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="reveal relative aspect-[4/3] overflow-hidden rounded-xl bg-deep shadow-card">
          <SafeImage src={resolveImage(content.experienceImage)} alt="Firefighter turnout coat, helmet, and gloves in a station locker" fill sizes="(min-width: 1024px) 600px, 92vw" className="object-cover" />
        </div>
        <div>
          <SectionHeading title={content.experienceHeading} />
          <p className="mt-5 text-lg leading-relaxed text-pretty">{content.experienceText}</p>
          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-[#c5d3de] pt-7">
            <div className="flex flex-col-reverse justify-end"><dt className="mt-1 text-slate">In the career fire service</dt><dd className="font-heading text-3xl font-extrabold text-fire sm:text-4xl">30+ years</dd></div>
            <div className="flex flex-col-reverse justify-end"><dt className="mt-1 text-slate">In business</dt><dd className="font-heading text-3xl font-extrabold text-fire sm:text-4xl">5 years</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
