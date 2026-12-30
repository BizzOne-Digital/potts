import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { ButtonLink } from "@/components/common/ButtonLink";
import { ContactLinks } from "@/components/common/ContactLinks";
import { PageHeader } from "@/components/common/PageHeader";
import { buttonVariants } from "@/components/ui/button";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, getSettings } from "@/lib/data/public";
import { quoteHref } from "@/lib/site";

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata("pay");

/** Payment happens on the provider's own page. This site never handles card details. */
export default async function PayOnlinePage() {
  const [content, settings] = await Promise.all([getPage("pay"), getSettings()]);
  const steps = [
    { title: content.stepOneTitle, text: content.stepOneText },
    { title: content.stepTwoTitle, text: content.stepTwoText },
    { title: content.stepThreeTitle, text: content.stepThreeText },
  ];
  return (
    <>
      <PageHeader heading={content.heading} intro={content.intro} image={content.headerImage} crumb="Pay Online" path="/pay-online" />
      <section className="section bg-white">
        <div className="container-site grid items-start gap-12 lg:grid-cols-[1fr_25rem] lg:gap-20">
          <div>
            <h2 className="text-title">{content.stepsHeading}</h2>
            <ol className="mt-8 space-y-7">
              {steps.map(({ title, text }, index) => (
                <li key={title} className="flex gap-5">
                  <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-[#e6eef5] font-heading text-lg font-extrabold text-fire">{index + 1}</span>
                  <div><h3 className="text-xl">{title}</h3><p className="mt-1.5 max-w-xl leading-relaxed text-slate">{text}</p></div>
                </li>
              ))}
            </ol>
            <p className="mt-10">Don&apos;t have a quote yet?</p>
            <ButtonLink href={quoteHref()} variant="outline" arrow className="mt-3">Get a Quote</ButtonLink>
          </div>
          <div className="rounded-xl border border-line bg-mist p-6 shadow-card sm:p-8">
            {settings.paymentUrl ? (
              <>
                <h2 className="text-2xl">{content.payHeading}</h2>
                <p className="mt-3 leading-relaxed">{content.payText}</p>
                <a href={settings.paymentUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "lg", className: "mt-6 w-full" })}>
                  {content.payButton}<ArrowUpRight className="size-5" aria-hidden /><span className="sr-only"> (opens in a new tab)</span>
                </a>
                <p className="mt-5 flex gap-2.5 text-sm text-slate"><LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden />Payment is completed on {new URL(settings.paymentUrl).hostname.replace(/^www\./, "")}. This website never sees or stores your card details.</p>
              </>
            ) : (
              <>
                <h2 className="text-2xl">Ready to pay for a confirmed quote?</h2>
                <p className="mt-3 mb-6 leading-relaxed">Contact us with your quote reference and we will send you payment instructions.</p>
                <ContactLinks settings={settings} />
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
