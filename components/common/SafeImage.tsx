"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { PLACEHOLDER_IMAGE } from "@/lib/uploads/shared";

/** next/image that switches to a neutral placeholder if the file cannot be loaded. */
export function SafeImage({ src, alt, ...props }: ImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);
  return <Image {...props} alt={alt} src={failedSrc === src ? PLACEHOLDER_IMAGE : src} onError={() => setFailedSrc(src)} />;
}
