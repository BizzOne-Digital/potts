import { SectionHeading } from "@/components/common/SectionHeading";
import { ServiceCard } from "@/components/services/ServiceCard";
import type { PageData } from "@/lib/content/definitions";
import type { ServiceView } from "@/types";

export function ServicesSection({ content, services }: { content: PageData<"home">; services: ServiceView[] }) {
  if (!services.length) return null;
  return (
    <section className="section bg-white">
      <div className="container-site">
        <SectionHeading title={content.servicesHeading} text={content.servicesText} />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => <li key={service.slug} className="reveal"><ServiceCard service={service} /></li>)}
        </ul>
      </div>
    </section>
  );
}
