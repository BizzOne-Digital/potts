import { SafeImage } from "@/components/common/SafeImage";
import { SectionHeading } from "@/components/common/SectionHeading";
import { resolveImage } from "@/lib/uploads/shared";
import type { GalleryView } from "@/types";

/** Shown only when the owner has published gallery images. */
export function Gallery({ heading, images }: { heading: string; images: GalleryView[] }) {
  if (!images.length) return null;
  return (
    <section className="section bg-white">
      <div className="container-site">
        <SectionHeading title={heading} />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => (
            <li key={image.id}>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-deep">
                  <SafeImage src={resolveImage(image.url)} alt={image.alt} fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 46vw, 92vw" className="object-cover" />
                </div>
                {image.caption ? <figcaption className="mt-3 text-slate">{image.caption}</figcaption> : null}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
