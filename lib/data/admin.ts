import "server-only";
import type { QueryFilter } from "mongoose";
import { getAdmin } from "@/lib/auth/session";
import { PENDING_QUOTE_STATUSES, QUOTE_STATUSES, REVIEW_STATUSES, type QuoteStatus, type ReviewStatus } from "@/lib/constants";
import { defaultSettings } from "@/lib/content/defaults";
import { mergePageData, type PageKey } from "@/lib/content/definitions";
import { connectDb } from "@/lib/db/connect";
import { ContactMessage, GalleryImage, PageContent, Product, QuoteRequest, Review, Service, SiteSettings } from "@/models";
import type { ContactMessageDoc } from "@/models/ContactMessage";
import type { ProductDoc } from "@/models/Product";
import type { QuoteRequestDoc } from "@/models/QuoteRequest";
import type { ReviewDoc } from "@/models/Review";
import type { ServiceDoc } from "@/models/Service";
import type { GalleryView, MessageView, Paged, ProductView, QuoteDetail, QuoteListItem, ReviewView, ServiceView, SettingsView, WithId } from "@/types";
import { toProductView, toServiceView } from "./serialize";

export const PAGE_SIZE = 15;
export type SearchParams = Record<string, string | string[] | undefined>;

/** Reads never rely on the page alone for authorization. */
async function authorize() {
  if (!(await getAdmin())) throw new Error("Unauthorized");
  await connectDb();
}

export function param(params: SearchParams | URLSearchParams, name: string) {
  const value = params instanceof URLSearchParams ? params.get(name) : params[name];
  return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 100) ?? "";
}

function searchRegex(term: string) {
  return new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

function paginate(params: SearchParams, total: number) {
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number.parseInt(param(params, "page"), 10) || 1), pageCount);
  return { page, pageCount, skip: (page - 1) * PAGE_SIZE };
}

type Lean<T> = T & { _id: unknown };

function toQuoteListItem(doc: Lean<QuoteRequestDoc>): QuoteListItem {
  return {
    id: String(doc._id),
    reference: doc.reference,
    fullName: doc.fullName,
    email: doc.email,
    serviceName: doc.serviceName,
    device: doc.sdCard?.scannerModel || [doc.deviceBrand, doc.deviceModel].filter(Boolean).join(" ") || "Not specified",
    location: `${doc.city}, ${doc.state}`,
    status: doc.status,
    quotedPriceCents: doc.quotedPriceCents ?? null,
    createdAt: doc.createdAt.toISOString(),
  };
}

function toMessageView(doc: Lean<ContactMessageDoc>): MessageView {
  return {
    id: String(doc._id),
    fullName: doc.fullName,
    email: doc.email,
    phone: doc.phone,
    subject: doc.subject,
    message: doc.message,
    read: doc.read,
    archived: doc.archived,
    emailStatus: doc.emailStatus,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function getDashboard() {
  await authorize();
  const active = { archived: false };
  const [total, fresh, pending, completed, messages, unread, services, quotes, recentMessages, emailFailures, pendingReviews] = await Promise.all([
    QuoteRequest.countDocuments(active),
    QuoteRequest.countDocuments({ ...active, status: "new" }),
    QuoteRequest.countDocuments({ ...active, status: { $in: PENDING_QUOTE_STATUSES } }),
    QuoteRequest.countDocuments({ ...active, status: "completed" }),
    ContactMessage.countDocuments(active),
    ContactMessage.countDocuments({ ...active, read: false }),
    Service.countDocuments({ active: true }),
    QuoteRequest.find(active).sort({ createdAt: -1 }).limit(6).lean(),
    ContactMessage.find(active).sort({ createdAt: -1 }).limit(5).lean(),
    QuoteRequest.countDocuments({ ...active, emailStatus: "failed" }),
    Review.countDocuments({ status: "pending" }),
  ]);
  return {
    stats: { total, fresh, pending, completed, messages, unread, services, emailFailures, pendingReviews },
    quotes: quotes.map(toQuoteListItem),
    messages: recentMessages.map(toMessageView),
  };
}

export function quoteFilter(params: SearchParams | URLSearchParams): QueryFilter<QuoteRequestDoc> {
  const filter: QueryFilter<QuoteRequestDoc> = { archived: param(params, "view") === "archived" };
  const status = param(params, "status");
  if ((QUOTE_STATUSES as readonly string[]).includes(status)) filter.status = status as QuoteStatus;
  const service = param(params, "service");
  if (service) filter.serviceSlug = service;
  const term = param(params, "q");
  if (term) {
    const match = searchRegex(term);
    filter.$or = ["reference", "fullName", "email", "phone", "deviceBrand", "deviceModel", "city", "state", "counties"].map(
      (field) => ({ [field]: match }),
    );
  }
  return filter;
}

export async function listQuotes(params: SearchParams): Promise<Paged<QuoteListItem>> {
  await authorize();
  const filter = quoteFilter(params);
  const total = await QuoteRequest.countDocuments(filter);
  const { page, pageCount, skip } = paginate(params, total);
  const docs = await QuoteRequest.find(filter)
    .select("reference fullName email serviceName deviceBrand deviceModel sdCard.scannerModel city state status quotedPriceCents createdAt")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(PAGE_SIZE)
    .lean();
  return { items: docs.map((doc) => toQuoteListItem(doc as Lean<QuoteRequestDoc>)), total, page, pageCount };
}

export async function getQuote(id: string): Promise<QuoteDetail | null> {
  await authorize();
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const doc = await QuoteRequest.findById(id).lean();
  if (!doc) return null;
  return {
    ...toQuoteListItem(doc),
    phone: doc.phone,
    requestType: doc.requestType,
    deviceBrand: doc.deviceBrand,
    deviceModel: doc.deviceModel,
    state: doc.state,
    city: doc.city,
    counties: doc.counties,
    agencies: doc.agencies,
    requirements: doc.requirements,
    notes: doc.notes,
    sdCard: doc.sdCard ? { ...doc.sdCard } : null,
    adminNotes: doc.adminNotes,
    archived: doc.archived,
    emailStatus: doc.emailStatus,
  };
}

export async function listMessages(params: SearchParams): Promise<Paged<MessageView>> {
  await authorize();
  const filter: QueryFilter<ContactMessageDoc> = { archived: param(params, "view") === "archived" };
  const read = param(params, "read");
  if (read === "unread" || read === "read") filter.read = read === "read";
  const term = param(params, "q");
  if (term) {
    const match = searchRegex(term);
    filter.$or = ["fullName", "email", "subject", "message"].map((field) => ({ [field]: match }));
  }
  const total = await ContactMessage.countDocuments(filter);
  const { page, pageCount, skip } = paginate(params, total);
  const docs = await ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean();
  return { items: docs.map(toMessageView), total, page, pageCount };
}

export async function getMessage(id: string): Promise<MessageView | null> {
  await authorize();
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const doc = await ContactMessage.findById(id).lean();
  return doc ? toMessageView(doc) : null;
}

export async function listReviews(params: SearchParams): Promise<Paged<ReviewView>> {
  await authorize();
  const filter: QueryFilter<ReviewDoc> = {};
  const status = param(params, "status");
  if ((REVIEW_STATUSES as readonly string[]).includes(status)) filter.status = status as ReviewStatus;
  const term = param(params, "q");
  if (term) {
    const match = searchRegex(term);
    filter.$or = ["name", "email", "text"].map((field) => ({ [field]: match }));
  }
  const total = await Review.countDocuments(filter);
  const { page, pageCount, skip } = paginate(params, total);
  const docs = await Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean();
  const items = docs.map((doc) => ({
    id: String(doc._id), name: doc.name, email: doc.email, location: doc.location, rating: doc.rating, text: doc.text, status: doc.status, createdAt: doc.createdAt.toISOString(),
  }));
  return { items, total, page, pageCount };
}

const withServiceId = (doc: Lean<ServiceDoc>): WithId<ServiceView> => ({ id: String(doc._id), ...toServiceView(doc) });
const withProductId = (doc: Lean<ProductDoc>): WithId<ProductView> => ({ id: String(doc._id), ...toProductView(doc) });

export async function listServices(params: SearchParams = {}): Promise<Paged<WithId<ServiceView>>> {
  await authorize();
  const filter: QueryFilter<ServiceDoc> = {};
  const status = param(params, "status");
  if (status === "active" || status === "inactive") filter.active = status === "active";
  const term = param(params, "q");
  if (term) filter.name = searchRegex(term);
  const total = await Service.countDocuments(filter);
  const { page, pageCount, skip } = paginate(params, total);
  const docs = await Service.find(filter).sort({ order: 1, _id: 1 }).skip(skip).limit(PAGE_SIZE).lean();
  return { items: docs.map(withServiceId), total, page, pageCount };
}

export async function getServiceOptions() {
  await authorize();
  const docs = await Service.find().select("name slug -_id").sort({ order: 1 }).lean();
  return docs.map((doc) => ({ value: doc.slug, label: doc.name }));
}

export async function getService(id: string) {
  await authorize();
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const doc = await Service.findById(id).lean();
  if (!doc) return null;
  const product = await Product.findOne({ serviceSlug: doc.slug, published: true }).select("title").lean();
  return { service: withServiceId(doc), linkedProduct: product ? { id: String(product._id), title: product.title } : null };
}

export async function listProducts(params: SearchParams): Promise<Paged<WithId<ProductView>>> {
  await authorize();
  const filter: QueryFilter<ProductDoc> = {};
  const status = param(params, "status");
  if (status === "published" || status === "unpublished") filter.published = status === "published";
  const term = param(params, "q");
  if (term) filter.title = searchRegex(term);
  const total = await Product.countDocuments(filter);
  const { page, pageCount, skip } = paginate(params, total);
  const docs = await Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean();
  return { items: docs.map(withProductId), total, page, pageCount };
}

export async function getProduct(id: string) {
  await authorize();
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const doc = await Product.findById(id).lean();
  return doc ? withProductId(doc) : null;
}

export async function listGallery(): Promise<GalleryView[]> {
  await authorize();
  const docs = await GalleryImage.find().sort({ order: 1, _id: 1 }).lean();
  return docs.map((doc) => ({ id: String(doc._id), url: doc.url, alt: doc.alt, caption: doc.caption, published: doc.published }));
}

export async function getEditablePage(key: PageKey) {
  await authorize();
  const doc = await PageContent.findOne({ key }).lean();
  return mergePageData(key, doc?.data) as Record<string, string>;
}

export async function getEditableSettings(): Promise<SettingsView> {
  await authorize();
  const doc = await SiteSettings.findOne({ key: "site" }).lean();
  const keys = Object.keys(defaultSettings) as (keyof SettingsView)[];
  return Object.fromEntries(keys.map((key) => [key, doc?.[key] || defaultSettings[key]])) as unknown as SettingsView;
}
