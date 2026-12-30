import { CalendarDays, HardHat } from "lucide-react";
import { UsaIcon } from "@/components/common/UsaIcon";
import type { PageData } from "@/lib/content/definitions";

export function TrustBar({ content }: { content: PageData<"home"> }) {
  const items = [
    { label: content.trustOne, icon: <HardHat className="size-14" strokeWidth={1.4} aria-hidden /> },
    { label: content.trustTwo, icon: <CalendarDays className="size-12" strokeWidth={1.5} aria-hidden /> },
    { label: content.trustThree, icon: <UsaIcon className="w-[4.5rem]" /> },
  ];
  return (
    <section aria-label="Experience" className="border-b border-line bg-white">
      <ul className="container-site grid divide-y divide-line py-3 md:grid-cols-3 md:divide-x md:divide-y-0 md:py-8">
        {items.map(({ label, icon }) => (
          <li key={label} className="flex items-center gap-5 py-5 md:justify-center md:px-4 md:py-3">
            <span className="grid w-[4.5rem] shrink-0 place-items-center text-fire">{icon}</span>
            <span className="max-w-[9.5rem] font-heading text-lg leading-snug font-extrabold text-deep lg:text-xl lg:leading-snug">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
