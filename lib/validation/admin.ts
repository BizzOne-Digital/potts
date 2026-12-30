import { z } from "zod";
import { AVAILABILITY, PRICING_TYPES, QUOTE_STATUSES, REQUEST_TYPES, REVIEW_STATUSES } from "@/lib/constants";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/constants";
import { centsField, emailField, imageField, optionalText, phoneField, requiredText, slugField, stringList } from "./common";

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required").max(200),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(200),
    newPassword: z.string().min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters`).max(200),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" })
  .refine((data) => data.newPassword !== data.currentPassword, { path: ["newPassword"], message: "Choose a different password" });

export const serviceSchema = z
  .object({
    name: requiredText("Service name", 120),
    slug: slugField,
    shortDescription: requiredText("Short description", 240),
    description: requiredText("Description", 3000),
    pricingType: z.enum(PRICING_TYPES),
    priceCents: centsField.nullable(),
    image: imageField,
    features: stringList(20),
    compatibility: stringList(40),
    includedItems: stringList(20),
    notice: optionalText(1000),
    requestType: z.enum(REQUEST_TYPES),
    order: z.number().int().min(0).max(999),
    active: z.boolean(),
    featured: z.boolean(),
  })
  .refine((data) => data.slug !== "other", { path: ["slug"], message: "This slug is reserved" })
  .refine((data) => data.pricingType === "quote" || data.priceCents !== null, {
    path: ["priceCents"],
    message: "Enter a price or choose Request a quote",
  });

export const productSchema = z.object({
  title: requiredText("Product title", 160),
  slug: slugField,
  description: requiredText("Description", 3000),
  priceCents: centsField,
  images: z.array(imageField.refine((value) => value !== "", "Upload an image")).max(8, "Use 8 images or fewer").default([]),
  compatibility: stringList(40),
  availability: z.enum(AVAILABILITY),
  stockQuantity: z.number().int().min(0).max(100_000).nullable(),
  serviceSlug: z.union([z.literal(""), slugField]),
  published: z.boolean(),
});

export const quoteUpdateSchema = z
  .object({
    status: z.enum(QUOTE_STATUSES),
    quotedPriceCents: centsField.nullable(),
    adminNotes: z.string().trim().max(5000),
    archived: z.boolean(),
  })
  .partial();

export const messageUpdateSchema = z.object({ read: z.boolean(), archived: z.boolean() }).partial();

export const reviewUpdateSchema = z.object({ status: z.enum(REVIEW_STATUSES) });

export const galleryCreateSchema = z.object({
  url: imageField.refine((value) => value !== "", "Upload an image"),
  alt: requiredText("Image description", 200),
  caption: optionalText(300),
});

export const galleryUpdateSchema = z
  .object({
    url: imageField.refine((value) => value !== "", "Upload an image"),
    alt: requiredText("Image description", 200),
    caption: z.string().trim().max(300),
    published: z.boolean(),
  })
  .partial();

export const galleryOrderSchema = z.object({ ids: z.array(z.string().regex(/^[a-f0-9]{24}$/i)).min(1).max(500) });

const socialUrl = (hosts: string[]) =>
  z
    .string()
    .trim()
    .max(300)
    .refine((value) => {
      if (value === "") return true;
      try {
        const url = new URL(value);
        return url.protocol === "https:" && hosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
      } catch {
        return false;
      }
    }, `Enter a full https:// link on ${hosts[0]}`);

const paymentUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => {
    if (value === "") return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname.includes(".") && !url.username;
    } catch {
      return false;
    }
  }, "Enter the full https:// payment link");

export const settingsSchema = z.object({
  businessName: requiredText("Business name", 120),
  logo: imageField,
  contactEmail: emailField,
  phone: phoneField,
  serviceArea: requiredText("Service area", 120),
  seoDescription: requiredText("Default description", 300),
  socialImage: imageField,
  facebookUrl: socialUrl(["facebook.com"]),
  instagramUrl: socialUrl(["instagram.com"]),
  youtubeUrl: socialUrl(["youtube.com", "youtu.be"]),
  paymentUrl: paymentUrl.default(""),
});
