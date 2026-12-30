import type { ProductDoc } from "@/models/Product";
import type { ServiceDoc } from "@/models/Service";
import type { ProductView, ServiceView } from "@/types";

export function toServiceView(doc: ServiceDoc): ServiceView {
  return {
    name: doc.name,
    slug: doc.slug,
    shortDescription: doc.shortDescription,
    description: doc.description,
    pricingType: doc.pricingType,
    priceCents: doc.priceCents ?? null,
    image: doc.image ?? "",
    features: [...(doc.features ?? [])],
    compatibility: [...(doc.compatibility ?? [])],
    includedItems: [...(doc.includedItems ?? [])],
    notice: doc.notice ?? "",
    requestType: doc.requestType,
    order: doc.order,
    active: doc.active,
    featured: doc.featured,
  };
}

export function toProductView(doc: ProductDoc): ProductView {
  return {
    title: doc.title,
    slug: doc.slug,
    description: doc.description,
    priceCents: doc.priceCents,
    images: [...(doc.images ?? [])],
    compatibility: [...(doc.compatibility ?? [])],
    availability: doc.availability,
    stockQuantity: doc.stockQuantity ?? null,
    serviceSlug: doc.serviceSlug ?? "",
    published: doc.published,
  };
}

/** A tracked item with no units left is out of stock whatever its availability label says. */
export function effectiveAvailability(product: Pick<ProductView, "availability" | "stockQuantity">) {
  return product.availability === "in_stock" && product.stockQuantity === 0 ? "out_of_stock" : product.availability;
}

/** The linked product is the single source of truth for a service's public price. */
export function applyProductPricing(services: ServiceView[], products: ProductView[]): ServiceView[] {
  return services.map((service) => {
    const product = products.find((item) => item.serviceSlug === service.slug);
    return product && service.pricingType !== "quote" ? { ...service, priceCents: product.priceCents } : service;
  });
}
