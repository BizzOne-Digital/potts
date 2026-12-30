import { FileText, MapPin } from "lucide-react";
import { HandheldIcon } from "@/components/common/HandheldIcon";
import { SectionHeading } from "@/components/common/SectionHeading";
import type { PageData } from "@/lib/content/definitions";

export function HowItWorks({ content }: { content: PageData<"home"> }) {
  const steps = [
    { icon: HandheldIcon, title: content.stepOneTitle, text: content.stepOneText },
    { icon: MapPin, title: content.stepTwoTitle, text: content.stepTwoText },
    { icon: FileText, title: content.stepThreeTitle, text: content.stepThreeText },
  ];
  return (
    <section className="section bg-white">
      <div className="container-site">
        <SectionHeading title={content.stepsHeading} text={content.stepsText} />
        <ol className="mt-12 grid md:grid-cols-3 md:gap-8 lg:gap-12">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="reveal relative flex gap-5 pb-10 last:pb-0 md:block md:pb-0">
              {index < steps.length - 1 ? (
                <span aria-hidden className="absolute top-20 bottom-0 left-10 w-0.5 bg-[#c5d3de] md:top-10 md:right-[-1.25rem] md:bottom-auto md:left-24 md:h-0.5 md:w-auto lg:right-[-2.25rem]" />
              ) : null}
              <span className="relative grid size-20 shrink-0 place-items-center rounded-full bg-[#e6eef5] text-fire"><Icon className="size-9" strokeWidth={1.7} aria-hidden /></span>
              <div className="pt-1 md:pt-6">
                <h3 className="text-xl">{index + 1}. {title}</h3>
                <p className="mt-2 max-w-sm leading-relaxed text-slate">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
