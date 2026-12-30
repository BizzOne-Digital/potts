import type { MetadataRoute } from "next";
import { NAV_LINKS, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...NAV_LINKS.map((link) => link.href), "/privacy-policy"].map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}` }));
}
