import { Check } from "lucide-react";
import { ContactLinks } from "@/components/common/ContactLinks";
import { PageHeader } from "@/components/common/PageHeader";
import { QuoteForm } from "@/components/quote/QuoteForm";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, getServices, getSettings } from "@/lib/data/public";
import { lines } from "@/lib/utils/format";

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("quote");

export default async function QuotePage() {
  const [content, services, settings] = await Promise.all([getPage("quote"), getServices(), getSettings()]);
  return (
    <>
      <PageHeader heading={content.heading} intro={content.intro} image={content.headerImage} crumb="Get a Quote" path="/get-a-quote" />
      <section className="bg-mist py-12 sm:py-16 lg:py-20">
        <div className="container-site grid items-start gap-10 lg:grid-cols-[1fr_21rem] lg:gap-14">
          <div className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-9">
            <QuoteForm
              services={services.map(({ slug, name, requestType, compatibility }) => ({ slug, name, requestType, compatibility }))}
              successText={content.successText}
            />
          </div>
          <aside className="space-y-10 lg:sticky lg:top-32">
            <div>
              <h2 className="text-xl">{content.sideHeading}</h2>
              <ul className="mt-4 space-y-3.5">
                {lines(content.sideItems).map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed"><Check className="mt-1 size-4.5 shrink-0 text-fire" strokeWidth={3} aria-hidden />{item}</li>
                ))}
              </ul>
            </div>
            <div className="border-t border-[#c5d3de] pt-8">
              <h2 className="mb-5 text-xl">Prefer to talk first?</h2>
              <ContactLinks settings={settings} />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
