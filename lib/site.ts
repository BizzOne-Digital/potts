/** Public origin without a trailing slash. Safe to import anywhere. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://pottsscannerandpager.com").replace(/\/+$/, "");

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/get-a-quote", label: "Get a Quote" },
  { href: "/contact", label: "Contact" },
] as const;

export function quoteHref(serviceSlug?: string) {
  return serviceSlug ? `/get-a-quote?service=${encodeURIComponent(serviceSlug)}` : "/get-a-quote";
}
