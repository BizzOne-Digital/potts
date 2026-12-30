import type { Metadata } from "next";
import { ButtonLink } from "@/components/common/ButtonLink";
import { AccentBar } from "@/components/common/SectionHeading";

export const metadata: Metadata = { title: "Page Not Found | Potts Radio & Scanner Programming" };

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-deep px-5 py-16">
      <div className="max-w-lg">
        <AccentBar />
        <h1 className="text-display text-white">Page not found</h1>
        <p className="mt-4 text-lg leading-relaxed text-[#dbe5ed]">The page may have moved, or the address may be mistyped.</p>
        <div className="mt-8 flex flex-wrap gap-3.5">
          <ButtonLink href="/" size="lg">Back to Home</ButtonLink>
          <ButtonLink href="/services" size="lg" variant="outlineLight">Explore Services</ButtonLink>
        </div>
      </div>
    </main>
  );
}
