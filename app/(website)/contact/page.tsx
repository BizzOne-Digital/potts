import { ButtonLink } from "@/components/common/ButtonLink";
import { ContactLinks } from "@/components/common/ContactLinks";
import { PageHeader } from "@/components/common/PageHeader";
import { ContactForm } from "@/components/contact/ContactForm";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, getSettings } from "@/lib/data/public";
import { quoteHref } from "@/lib/site";

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("contact");

export default async function ContactPage() {
  const [content, settings] = await Promise.all([getPage("contact"), getSettings()]);
  return (
    <>
      <PageHeader heading={content.heading} intro={content.intro} image={content.headerImage} crumb="Contact" path="/contact" />
      <section className="section bg-white">
        <div className="container-site grid gap-14 lg:grid-cols-[21rem_1fr] lg:gap-20">
          <div>
            <h2 className="mb-7 text-2xl">Contact information</h2>
            <ContactLinks settings={settings} />
            <div className="mt-10 rounded-lg bg-mist p-6">
              <p className="leading-relaxed">{content.quoteHint}</p>
              <ButtonLink href={quoteHref()} arrow className="mt-5">Get a Quote</ButtonLink>
            </div>
          </div>
          <div>
            <h2 className="mb-5 text-2xl">{content.formHeading}</h2>
            <ContactForm successText={content.successText} />
          </div>
        </div>
      </section>
    </>
  );
}
