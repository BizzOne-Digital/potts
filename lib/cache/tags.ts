import "server-only";
import { revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  settings: "settings",
  services: "services",
  products: "products",
  pages: "pages",
  gallery: "gallery",
  reviews: "reviews",
} as const;

export type CacheTag = keyof typeof CACHE_TAGS;

/** Expires public content immediately, so the next visitor sees the admin's change. */
export function revalidateContent(...tags: CacheTag[]) {
  for (const tag of tags) revalidateTag(CACHE_TAGS[tag], { expire: 0 });
}
