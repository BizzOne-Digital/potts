import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { CACHE_TAGS, type CacheTag } from "@/lib/cache/tags";
import { defaultProducts, defaultServices, defaultSettings } from "@/lib/content/defaults";
import { mergePageData, type PageData, type PageKey } from "@/lib/content/definitions";
import { connectDb } from "@/lib/db/connect";
import { env } from "@/lib/env";
import { GalleryImage, PageContent, Product, Review, Service, SiteSettings } from "@/models";
import type { GalleryView, ProductView, ReviewSummary, ServiceView, SettingsView } from "@/types";
import { applyProductPricing, toProductView, toServiceView } from "./serialize";

/**
 * Tagged cache for public content. Without a database the supplied defaults are
 * served. If a configured database is unreachable the error propagates, so the
 * last good page stays live instead of being replaced by default copy.
 */
function cachedContent<T>(name: string, tag: CacheTag, fallback: T, load: () => Promise<T>) {
  const cached = unstable_cache(
    async () => {
      await connectDb();
      return load();
    },
    ["content", name],
    { tags: [CACHE_TAGS[tag]], revalidate: 3600 },
  );
  return cache(async () => (env.mongoUri ? cached() : fallback));
}

const isSeeded = async () => Boolean(await SiteSettings.exists({ key: "site" }));

export const getSettings = cachedContent<SettingsView>("settings", "settings", defaultSettings, async () => {
  const doc = await SiteSettings.findOne({ key: "site" }).lean();
  if (!doc) return defaultSettings;
  return {
    businessName: doc.businessName || defaultSettings.businessName,
    logo: doc.logo || defaultSettings.logo,
    contactEmail: doc.contactEmail || defaultSettings.contactEmail,
    phone: doc.phone || defaultSettings.phone,
    serviceArea: doc.serviceArea || defaultSettings.serviceArea,
    seoDescription: doc.seoDescription || defaultSettings.seoDescription,
    socialImage: doc.socialImage || defaultSettings.socialImage,
    facebookUrl: doc.facebookUrl ?? "",
    instagramUrl: doc.instagramUrl ?? "",
    youtubeUrl: doc.youtubeUrl ?? "",
    paymentUrl: doc.paymentUrl ?? "",
  };
});

export async function loadActiveServices() {
  const docs = await Service.find({ active: true }).sort({ order: 1, _id: 1 }).lean();
  return docs.length || (await isSeeded()) ? docs.map(toServiceView) : defaultServices;
}

const getRawServices = cachedContent<ServiceView[]>("services", "services", defaultServices, loadActiveServices);

export const getProducts = cachedContent<ProductView[]>("products", "products", defaultProducts, async () => {
  const docs = await Product.find({ published: true }).sort({ createdAt: 1 }).lean();
  return docs.length || (await isSeeded()) ? docs.map(toProductView) : defaultProducts;
});

export const getServices = cache(async () => {
  const [services, products] = await Promise.all([getRawServices(), getProducts()]);
  return applyProductPricing(services, products);
});

const getAllPages = cachedContent<Record<string, Record<string, string>>>("pages", "pages", {}, async () => {
  const docs = await PageContent.find().select("key data -_id").lean();
  return Object.fromEntries(docs.map((doc) => [doc.key, doc.data]));
});

export async function getPage<K extends PageKey>(key: K): Promise<PageData<K>> {
  return mergePageData(key, (await getAllPages())[key]);
}

export const getGallery = cachedContent<GalleryView[]>("gallery", "gallery", [], async () => {
  const docs = await GalleryImage.find({ published: true }).sort({ order: 1, _id: 1 }).limit(24).lean();
  return docs.map((doc) => ({ id: String(doc._id), url: doc.url, alt: doc.alt, caption: doc.caption, published: true }));
});

/** Email addresses are never selected, so they cannot reach a public page. */
export const getReviews = cachedContent<ReviewSummary>("reviews", "reviews", { items: [], count: 0, average: 0 }, async () => {
  const published = { status: "published" as const };
  const [docs, [totals]] = await Promise.all([
    Review.find(published).select("name location rating text").sort({ createdAt: -1 }).limit(60).lean(),
    Review.aggregate<{ count: number; average: number }>([{ $match: published }, { $group: { _id: null, count: { $sum: 1 }, average: { $avg: "$rating" } } }]),
  ]);
  return {
    items: docs.map((doc) => ({ id: String(doc._id), name: doc.name, location: doc.location, rating: doc.rating, text: doc.text })),
    count: totals?.count ?? 0,
    average: totals?.average ?? 0,
  };
});
