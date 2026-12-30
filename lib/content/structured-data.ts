import { effectiveAvailability } from "@/lib/data/serialize";
import { SITE_URL } from "@/lib/site";
import { resolveImage } from "@/lib/uploads/shared";
import type { ProductView, ServiceView, SettingsView } from "@/types";

const SCHEMA_AVAILABILITY = {
  made_to_order: "https://schema.org/MadeToOrder",
  in_stock: "https://schema.org/InStock",
  out_of_stock: "https://schema.org/OutOfStock",
};
const dollars = (cents: number) => (cents / 100).toFixed(2);

export function servicesJsonLd(services: ServiceView[], products: ProductView[], settings: SettingsView) {
  const provider = { "@id": `${SITE_URL}/#organization` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...services
        .filter((service) => !products.some((product) => product.serviceSlug === service.slug))
        .map((service) => ({
          "@type": "Service",
          name: service.name,
          description: service.description,
          url: `${SITE_URL}/services#${service.slug}`,
          provider,
          areaServed: { "@type": "Country", name: "United States" },
          ...(service.pricingType !== "quote" && service.priceCents !== null
            ? {
                offers: {
                  "@type": "Offer",
                  priceCurrency: "USD",
                  priceSpecification: {
                    "@type": "PriceSpecification",
                    priceCurrency: "USD",
                    [service.pricingType === "starting_from" ? "minPrice" : "price"]: dollars(service.priceCents),
                  },
                },
              }
            : {}),
        })),
      ...products.map((product) => ({
        "@type": "Product",
        name: product.title,
        description: product.description,
        image: product.images.map((image) => `${SITE_URL}${resolveImage(image)}`),
        brand: { "@type": "Brand", name: settings.businessName },
        offers: {
          "@type": "Offer",
          price: dollars(product.priceCents),
          priceCurrency: "USD",
          availability: SCHEMA_AVAILABILITY[effectiveAvailability(product)],
          url: `${SITE_URL}/services${product.serviceSlug ? `#${product.serviceSlug}` : ""}`,
          seller: provider,
        },
      })),
    ],
  };
}
