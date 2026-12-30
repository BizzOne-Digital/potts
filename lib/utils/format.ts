import type { PricingType } from "@/lib/constants";

export function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function formatPrice(pricingType: PricingType, priceCents: number | null) {
  if (pricingType === "quote" || priceCents === null) return "Request a Quote";
  return pricingType === "starting_from" ? `From ${formatMoney(priceCents)}` : formatMoney(priceCents);
}

/** Fixed time zone keeps server output deterministic; the business is on Eastern time. */
export function formatDate(value: string | Date, withTime = false) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
    timeZone: "America/New_York",
  }).format(new Date(value));
}

export function telHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `tel:+${digits.length === 10 ? `1${digits}` : digits}`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function lines(value: string) {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}
