import Image from "next/image";
import { SafeImage } from "@/components/common/SafeImage";
import { resolveImage } from "@/lib/uploads/shared";
import { cn } from "@/lib/utils/cn";

export function Logo({ src, name, className, eager }: { src: string; name: string; className?: string; eager?: boolean }) {
  const url = resolveImage(src, "/brand/logo.svg");
  const props = { src: url, width: 916, height: 268, className: cn("h-auto w-auto object-contain object-left", className) };
  // Vector files are served as they are; the optimizer only handles raster images.
  return url.endsWith(".svg") ? <Image {...props} alt={name} unoptimized loading={eager ? "eager" : "lazy"} /> : <SafeImage {...props} alt={name} loading={eager ? "eager" : "lazy"} sizes="260px" />;
}
