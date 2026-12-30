import "server-only";
import type { EmailStatus } from "@/lib/constants";
import { defaultSettings } from "@/lib/content/defaults";
import { env } from "@/lib/env";
import { SITE_URL } from "@/lib/site";
import { ContactMessage, QuoteRequest, Review, SiteSettings } from "@/models";
import { sendMail, type Mail } from "./mailer";
import { contactNotification, quoteAcknowledgment, quoteNotification, reviewNotification } from "./templates";

async function deliver(mail: Mail): Promise<EmailStatus> {
  try {
    return (await sendMail(mail)) ? "sent" : "not_configured";
  } catch (error) {
    // The SMTP response code is enough to diagnose without logging addresses.
    console.error("[email] delivery failed:", (error as { code?: string }).code ?? "unknown");
    return "failed";
  }
}

async function getOwner() {
  const settings = await SiteSettings.findOne({ key: "site" }).select("contactEmail businessName").lean();
  return {
    email: env.adminEmail ?? settings?.contactEmail ?? defaultSettings.contactEmail,
    businessName: settings?.businessName ?? defaultSettings.businessName,
  };
}

export async function notifyQuote(id: string, options: { acknowledge?: boolean } = {}) {
  const quote = await QuoteRequest.findById(id).lean();
  if (!quote) return null;
  const owner = await getOwner();
  const emailStatus = await deliver({ to: owner.email, replyTo: quote.email, ...quoteNotification(quote, `${SITE_URL}/admin/quotes/${id}`) });
  await QuoteRequest.updateOne({ _id: id }, { emailStatus }, { timestamps: false });
  if (options.acknowledge && env.customerAck) {
    await deliver({ to: quote.email, replyTo: owner.email, ...quoteAcknowledgment(quote, owner.businessName) });
  }
  return emailStatus;
}

export async function notifyContact(id: string) {
  const message = await ContactMessage.findById(id).lean();
  if (!message) return null;
  const owner = await getOwner();
  const emailStatus = await deliver({ to: owner.email, replyTo: message.email, ...contactNotification(message, `${SITE_URL}/admin/messages/${id}`) });
  await ContactMessage.updateOne({ _id: id }, { emailStatus }, { timestamps: false });
  return emailStatus;
}

export async function notifyReview(id: string) {
  const review = await Review.findById(id).lean();
  if (!review) return;
  const owner = await getOwner();
  await deliver({ to: owner.email, replyTo: review.email, ...reviewNotification(review, `${SITE_URL}/admin/reviews?status=pending`) });
}
