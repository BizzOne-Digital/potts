import { adminRoute } from "@/lib/api/handler";
import { QUOTE_STATUS_LABELS } from "@/lib/constants";
import { quoteFilter } from "@/lib/data/admin";
import { toCsv } from "@/lib/utils/csv";
import { formatDate } from "@/lib/utils/format";
import { QuoteRequest } from "@/models";

const HEADER = [
  "Reference", "Submitted (ET)", "Status", "Service", "Name", "Email", "Phone", "Device brand", "Device model", "City", "State",
  "Counties", "Agencies", "Requirements", "Notes", "SD scanner model", "SD quantity", "Ship to", "Quoted price (USD)", "Admin notes",
];

/** Exports the rows matching the current list filters. */
export const GET = adminRoute(async (request) => {
  const quotes = await QuoteRequest.find(quoteFilter(new URL(request.url).searchParams)).sort({ createdAt: -1 }).limit(10_000).lean();
  const rows = quotes.map((quote) => [
    quote.reference, formatDate(quote.createdAt, true), QUOTE_STATUS_LABELS[quote.status], quote.serviceName, quote.fullName,
    quote.email, quote.phone, quote.deviceBrand, quote.deviceModel, quote.city, quote.state, quote.counties, quote.agencies,
    quote.requirements, quote.notes, quote.sdCard?.scannerModel, quote.sdCard?.quantity,
    quote.sdCard ? [quote.sdCard.addressLine1, quote.sdCard.addressLine2, `${quote.sdCard.city}, ${quote.sdCard.state} ${quote.sdCard.zip}`].filter(Boolean).join(", ") : "",
    typeof quote.quotedPriceCents === "number" ? quote.quotedPriceCents / 100 : "", quote.adminNotes,
  ]);
  // The byte-order mark makes Excel read the file as UTF-8.
  return new Response(`\uFEFF${toCsv([HEADER, ...rows])}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="quote-requests-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
});
