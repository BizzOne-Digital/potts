import { CtaBanner } from "@/components/common/CtaBanner";
import { AboutPreview } from "@/components/home/AboutPreview";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { TrustBar } from "@/components/home/TrustBar";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, getReviews, getServices } from "@/lib/data/public";

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("home");

export default async function HomePage() {
  const [content, services, reviews] = await Promise.all([getPage("home"), getServices(), getReviews()]);
  return (
    <>
      <Hero content={content} />
      <TrustBar content={content} />
      <ServicesSection content={content} services={services.filter((service) => service.featured).slice(0, 8)} />
      <AboutPreview content={content} />
      <HowItWorks content={content} />
      <ReviewsSection content={content} reviews={reviews} />
      <CtaBanner />
    </>
  );
}
