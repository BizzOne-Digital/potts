import type { Availability, EmailStatus, PricingType, QuoteStatus, RequestType, ReviewStatus } from "@/lib/constants";

export interface ServiceView {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  pricingType: PricingType;
  priceCents: number | null;
  image: string;
  features: string[];
  compatibility: string[];
  includedItems: string[];
  notice: string;
  requestType: RequestType;
  order: number;
  active: boolean;
  featured: boolean;
}

export interface ProductView {
  title: string;
  slug: string;
  description: string;
  priceCents: number;
  images: string[];
  compatibility: string[];
  availability: Availability;
  stockQuantity: number | null;
  serviceSlug: string;
  published: boolean;
}

export interface SettingsView {
  businessName: string;
  logo: string;
  contactEmail: string;
  phone: string;
  serviceArea: string;
  seoDescription: string;
  socialImage: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  paymentUrl: string;
}

export interface GalleryView {
  id: string;
  url: string;
  alt: string;
  caption: string;
  published: boolean;
}

export type WithId<T> = T & { id: string };

export interface SdCardDetails {
  scannerModel: string;
  quantity: number;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zip: string;
}

export interface QuoteListItem {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  serviceName: string;
  device: string;
  location: string;
  status: QuoteStatus;
  quotedPriceCents: number | null;
  createdAt: string;
}

export interface QuoteDetail extends QuoteListItem {
  phone: string;
  requestType: RequestType;
  deviceBrand: string;
  deviceModel: string;
  state: string;
  city: string;
  counties: string;
  agencies: string;
  requirements: string;
  notes: string;
  sdCard: SdCardDetails | null;
  adminNotes: string;
  archived: boolean;
  emailStatus: EmailStatus;
}

export interface MessageView {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read: boolean;
  archived: boolean;
  emailStatus: EmailStatus;
  createdAt: string;
}

export interface PublicReview {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
}

export interface ReviewSummary {
  items: PublicReview[];
  count: number;
  average: number;
}

export interface ReviewView extends PublicReview {
  email: string;
  status: ReviewStatus;
  createdAt: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
}
