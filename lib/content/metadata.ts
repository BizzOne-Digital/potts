import type { Metadata } from "next";
import { getPage, getSettings } from "@/lib/data/public";
import { resolveImage } from "@/lib/uploads/shared";
import { pageDefinitions, type PageKey } from "./definitions";

type SeoPageKey = Exclude<PageKey, "shared">;

export async function buildMetadata(input: { title: string; description: string; path: string }): Promise<Metadata> {
  const settings = await getSettings();
  const image = { url: resolveImage(settings.socialImage, "/images/og.jpg"), alt: settings.businessName };
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: input.path },
    openGraph: { type: "website", locale: "en_US", siteName: settings.businessName, title: input.title, description: input.description, url: input.path, images: [image] },
    twitter: { card: "summary_large_image", title: input.title, description: input.description, images: [image] },
  };
}

export async function pageMetadata(key: SeoPageKey) {
  const { seoTitle, seoDescription } = await getPage(key);
  return buildMetadata({ title: seoTitle, description: seoDescription, path: pageDefinitions[key].path });
}
