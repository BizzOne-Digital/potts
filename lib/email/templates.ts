import type { ContactMessageDoc } from "@/models/ContactMessage";
import type { QuoteRequestDoc } from "@/models/QuoteRequest";
import type { ReviewDoc } from "@/models/Review";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

type Row = [label: string, value: string | number | null | undefined];

function render(title: string, intro: string, rows: Row[], action?: { label: string; url: string }) {
  const filled = rows.filter(([, value]) => value !== null && value !== undefined && value !== "");
  const html = `<!doctype html><html><body style="margin:0;background:#F1F5F8;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#263238">
<table role="presentation" width="100%" style="max-width:620px;margin:0 auto;background:#fff;border-radius:8px;border-collapse:collapse">
<tr><td style="background:#071F35;color:#fff;padding:20px 28px;font-size:18px;font-weight:bold;border-radius:8px 8px 0 0">${escapeHtml(title)}</td></tr>
<tr><td style="padding:24px 28px"><p style="margin:0 0 18px;line-height:1.5">${escapeHtml(intro)}</p>
<table role="presentation" width="100%" style="border-collapse:collapse">${filled
    .map(
      ([label, value]) =>
        `<tr><td style="padding:9px 12px 9px 0;border-top:1px solid #DCE5EC;width:34%;vertical-align:top;color:#546570;font-size:14px">${escapeHtml(label)}</td><td style="padding:9px 0;border-top:1px solid #DCE5EC;font-size:14px;white-space:pre-line">${escapeHtml(String(value))}</td></tr>`,
    )
    .join("")}</table>${
    action
      ? `<p style="margin:24px 0 0"><a href="${escapeHtml(action.url)}" style="background:#C83A3A;color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px;display:inline-block;font-weight:bold">${escapeHtml(action.label)}</a></p>`
      : ""
  }</td></tr></table></body></html>`;
  const text = [title, "", intro, "", ...filled.map(([label, value]) => `${label}: ${value}`), ...(action ? ["", `${action.label}: ${action.url}`] : [])].join("\n");
  return { html, text };
}

export function quoteRows(quote: QuoteRequestDoc): Row[] {
  const card = quote.sdCard;
  return [
    ["Reference", quote.reference],
    ["Service", quote.serviceName],
    ["Name", quote.fullName],
    ["Email", quote.email],
    ["Phone", quote.phone],
    ["Device", [quote.deviceBrand, quote.deviceModel].filter(Boolean).join(" ")],
    ["Programming area", `${quote.city}, ${quote.state}`],
    ["Counties", quote.counties],
    ["Agencies", quote.agencies],
    ["Scanner model", card?.scannerModel],
    ["Quantity", card?.quantity],
    ["Ship to", card ? [card.addressLine1, card.addressLine2, `${card.city}, ${card.state} ${card.zip}`].filter(Boolean).join("\n") : ""],
    ["Requirements", quote.requirements],
    ["Notes", quote.notes],
  ];
}

export function quoteNotification(quote: QuoteRequestDoc, adminUrl: string) {
  return {
    subject: `New quote request ${quote.reference}: ${quote.serviceName}`,
    ...render("New quote request", `${quote.fullName} requested a quote. Reply to this email to reach them directly.`, quoteRows(quote), { label: "Open in dashboard", url: adminUrl }),
  };
}

export function contactNotification(message: ContactMessageDoc, adminUrl: string) {
  return {
    subject: `New website message: ${message.subject}`,
    ...render(
      "New contact message",
      `${message.fullName} sent a message. Reply to this email to reach them directly.`,
      [["Name", message.fullName], ["Email", message.email], ["Phone", message.phone], ["Subject", message.subject], ["Message", message.message]],
      { label: "Open in dashboard", url: adminUrl },
    ),
  };
}

export function reviewNotification(review: ReviewDoc, adminUrl: string) {
  return {
    subject: "New customer review waiting for approval",
    ...render(
      "New customer review",
      "It is not on the website yet. Open the dashboard to publish or hide it.",
      [["Name", review.name], ["Email", review.email], ["Location", review.location], ["Rating", `${review.rating} out of 5`], ["Review", review.text]],
      { label: "Open in dashboard", url: adminUrl },
    ),
  };
}

/** Contains no visitor-written text, so the form cannot be used to send someone else a message. */
export function quoteAcknowledgment(quote: QuoteRequestDoc, businessName: string) {
  return {
    subject: `We received your quote request (${quote.reference})`,
    ...render(businessName, "Thank you for your request. We will review your device and area, then get back to you with a personalized quote.", [
      ["Reference", quote.reference],
      ["Service", quote.serviceName],
    ]),
  };
}
