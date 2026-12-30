/** Public origin without a trailing slash. Safe to import anywhere. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://pottsscannerandpager.com").replace(/\/+$/, "");

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/reviews", label: "Reviews" },
  { href: "/get-a-quote", label: "Get a Quote" },
  { href: "/pay-online", label: "Pay Online" },
  { href: "/contact", label: "Contact" },
] as const;

/** The desktop header shows quotes and payments as buttons instead of links. */
export const HEADER_LINKS = NAV_LINKS.filter(({ href }) => href !== "/get-a-quote" && href !== "/pay-online");

export function quoteHref(serviceSlug?: string) {
  return serviceSlug ? `/get-a-quote?service=${encodeURIComponent(serviceSlug)}` : "/get-a-quote";
}
