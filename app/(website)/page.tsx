import { CtaBanner } from "@/components/common/CtaBanner";
import { AboutPreview } from "@/components/home/AboutPreview";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ServicesSection } from "@/components/home/ServicesSection";
import { TrustBar } from "@/components/home/TrustBar";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, getServices } from "@/lib/data/public";

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("home");

export default async function HomePage() {
  const [content, services] = await Promise.all([getPage("home"), getServices()]);
  return (
    <>
      <Hero content={content} />
      <TrustBar content={content} />
      <ServicesSection content={content} services={services.filter((service) => service.featured).slice(0, 8)} />
      <AboutPreview content={content} />
      <HowItWorks content={content} />
      <CtaBanner />
    </>
  );
}
