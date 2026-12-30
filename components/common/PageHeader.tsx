import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { resolveImage } from "@/lib/uploads/shared";
import { JsonLd } from "./JsonLd";
import { RadioWaves } from "./RadioWaves";
import { SafeImage } from "./SafeImage";
import { AccentBar } from "./SectionHeading";

interface Props {
  heading: string;
  intro?: string;
  image?: string;
  /** Short name for the breadcrumb trail. */
  crumb: string;
  path: string;
}

export function PageHeader({ heading, intro, image, crumb, path }: Props) {
  return (
    <section className="relative isolate overflow-hidden bg-deep">
      {image ? (
        <div className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[56%]" aria-hidden>
          <SafeImage src={resolveImage(image)} alt="" fill preload sizes="(min-width: 1024px) 56vw, 100vw" className="object-cover opacity-40 lg:opacity-100" />
          <div className="absolute inset-0 bg-linear-to-r from-deep via-deep/50 to-transparent" />
        </div>
      ) : null}
      <RadioWaves className="absolute -bottom-px left-[38%] -z-10 hidden w-[42rem] opacity-60 lg:block" />
      <div className="container-site py-12 sm:py-16 lg:py-20">
        <nav aria-label="Breadcrumb" className="enter mb-8">
          <ol className="flex items-center gap-2 text-sm text-[#c9d6e1]">
            <li><Link href="/" className="underline-offset-4 hover:text-white hover:underline">Home</Link></li>
            <li aria-hidden><ChevronRight className="size-4" /></li>
            <li aria-current="page" className="font-medium text-white">{crumb}</li>
          </ol>
        </nav>
        <div className="enter max-w-2xl">
          <AccentBar />
          <h1 className="text-display text-white">{heading}</h1>
          {intro ? <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#dbe5ed] text-pretty">{intro}</p> : null}
        </div>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: crumb, item: `${SITE_URL}${path}` },
          ],
        }}
      />
    </section>
  );
}
