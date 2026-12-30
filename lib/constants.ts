export const PRICING_TYPES = ["starting_from", "fixed", "quote"] as const;
export type PricingType = (typeof PRICING_TYPES)[number];
export const PRICING_TYPE_LABELS: Record<PricingType, string> = {
  starting_from: "Starting from",
  fixed: "Fixed price",
  quote: "Request a quote",
};

export const REQUEST_TYPES = ["programming", "sd-card", "other"] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];

export const AVAILABILITY = ["made_to_order", "in_stock", "out_of_stock"] as const;
export type Availability = (typeof AVAILABILITY)[number];
export const AVAILABILITY_LABELS: Record<Availability, string> = {
  made_to_order: "Programmed to order",
  in_stock: "In stock",
  out_of_stock: "Currently out of stock",
};

export const QUOTE_STATUSES = ["new", "in_review", "quote_sent", "accepted", "completed", "cancelled"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];
export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  new: "New",
  in_review: "In Review",
  quote_sent: "Quote Sent",
  accepted: "Accepted",
  completed: "Completed",
  cancelled: "Cancelled",
};
/** Open requests that still need work after the first look. */
export const PENDING_QUOTE_STATUSES: QuoteStatus[] = ["in_review", "quote_sent", "accepted"];

export const EMAIL_STATUSES = ["pending", "sent", "failed", "not_configured"] as const;
export type EmailStatus = (typeof EMAIL_STATUSES)[number];
export const EMAIL_STATUS_LABELS: Record<EmailStatus, string> = {
  pending: "Sending",
  sent: "Email sent",
  failed: "Email failed",
  not_configured: "Email not set up",
};

export const REVIEW_STATUSES = ["pending", "published", "hidden"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];
export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = { pending: "Waiting for approval", published: "Published", hidden: "Hidden" };

export const OTHER_SERVICE = { slug: "other", name: "Other / Not Sure" } as const;

export const MAX_SD_CARD_QUANTITY = 20;

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas",
  "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
  "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York",
  "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island",
  "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington",
  "West Virginia", "Wisconsin", "Wyoming",
] as const;
