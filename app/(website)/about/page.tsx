import { Approach } from "@/components/about/Approach";
import { FireExperience } from "@/components/about/FireExperience";
import { Gallery } from "@/components/about/Gallery";
import { Story } from "@/components/about/Story";
import { WhyChoose } from "@/components/about/WhyChoose";
import { CtaBanner } from "@/components/common/CtaBanner";
import { PageHeader } from "@/components/common/PageHeader";
import { pageMetadata } from "@/lib/content/metadata";
import { getGallery, getPage } from "@/lib/data/public";

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("about");

export default async function AboutPage() {
  const [content, gallery] = await Promise.all([getPage("about"), getGallery()]);
  return (
    <>
      <PageHeader heading={content.heading} intro={content.intro} image={content.headerImage} crumb="About Us" path="/about" />
      <Story content={content} />
      <FireExperience content={content} />
      <Approach content={content} />
      <WhyChoose content={content} />
      <Gallery heading={content.galleryHeading} images={gallery} />
      <CtaBanner />
    </>
  );
}
