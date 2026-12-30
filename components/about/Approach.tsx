import { MapPinned, RadioTower, SlidersHorizontal } from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";
import type { PageData } from "@/lib/content/definitions";

export function Approach({ content }: { content: PageData<"about"> }) {
  const points = [
    { icon: RadioTower, title: content.approachOneTitle, text: content.approachOneText },
    { icon: MapPinned, title: content.approachTwoTitle, text: content.approachTwoText },
    { icon: SlidersHorizontal, title: content.approachThreeTitle, text: content.approachThreeText },
  ];
  return (
    <section className="section bg-white">
      <div className="container-site">
        <SectionHeading title={content.approachHeading} text={content.approachText} />
        <ul className="mt-10 grid gap-8 md:grid-cols-3 lg:gap-12">
          {points.map(({ icon: Icon, title, text }) => (
            <li key={title} className="reveal border-t-2 border-deep pt-6">
              <Icon className="size-9 text-fire" strokeWidth={1.6} aria-hidden />
              <h3 className="mt-5 text-xl">{title}</h3>
              <p className="mt-2.5 leading-relaxed text-slate">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
