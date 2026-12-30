import { ShieldCheck } from "lucide-react";
import { CtaBanner } from "@/components/common/CtaBanner";
import { JsonLd } from "@/components/common/JsonLd";
import { PageHeader } from "@/components/common/PageHeader";
import { ServiceDetail } from "@/components/services/ServiceDetail";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, getProducts, getServices, getSettings } from "@/lib/data/public";
import { servicesJsonLd } from "@/lib/content/structured-data";

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("services");

export default async function ServicesPage() {
  const [content, services, products, settings] = await Promise.all([getPage("services"), getServices(), getProducts(), getSettings()]);
  return (
    <>
      <PageHeader heading={content.heading} intro={content.intro} image={content.headerImage} crumb="Services" path="/services" />
      {services.map((service, index) => (
        <ServiceDetail key={service.slug} service={service} product={products.find((product) => product.serviceSlug === service.slug)} index={index} />
      ))}
      <section className="border-t border-line bg-white py-14">
        <div className="container-site flex flex-col gap-5 sm:flex-row">
          <ShieldCheck className="size-10 shrink-0 text-navy" strokeWidth={1.6} aria-hidden />
          <div>
            <h2 className="text-2xl">{content.noticeHeading}</h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-pretty">{content.noticeText}</p>
          </div>
        </div>
      </section>
      <CtaBanner />
      <JsonLd data={servicesJsonLd(services, products, settings)} />
    </>
  );
}
