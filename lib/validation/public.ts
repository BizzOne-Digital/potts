import { z } from "zod";
import { MAX_SD_CARD_QUANTITY, REQUEST_TYPES, US_STATES } from "@/lib/constants";
import {
  emailField,
  optionalPhoneField,
  optionalText,
  phoneField,
  requiredText,
  submissionIdField,
} from "./common";

const stateField = z.enum(US_STATES, { error: "Select a state" });

const sdCardSchema = z.object({
  scannerModel: requiredText("Scanner model", 80),
  quantity: z.coerce
    .number({ error: "Enter a quantity" })
    .int("Enter a whole number")
    .min(1, "Enter at least 1")
    .max(MAX_SD_CARD_QUANTITY, `For more than ${MAX_SD_CARD_QUANTITY} cards, add the details in your notes`),
  addressLine1: requiredText("Street address", 160),
  addressLine2: optionalText(160),
  city: requiredText("City", 100),
  state: stateField,
  zip: z.string().trim().regex(/^\d{5}(?:-\d{4})?$/, "Enter a valid ZIP code"),
});

/** `requestType` drives conditional fields. The API recomputes it from the selected service. */
export const quoteSchema = z
  .object({
    submissionId: submissionIdField,
    fullName: requiredText("Full name", 120),
    email: emailField,
    phone: phoneField,
    service: requiredText("Service", 80),
    requestType: z.enum(REQUEST_TYPES),
    deviceBrand: optionalText(80),
    deviceModel: optionalText(80),
    state: stateField,
    city: requiredText("City", 100),
    counties: requiredText("County or counties", 300),
    agencies: optionalText(1000),
    requirements: optionalText(3000),
    notes: optionalText(2000),
    sdCard: sdCardSchema.nullable().default(null),
  })
  .superRefine((data, ctx) => {
    if (data.requestType === "programming") {
      if (!data.deviceBrand) ctx.addIssue({ code: "custom", path: ["deviceBrand"], message: "Device brand is required" });
      if (!data.deviceModel) ctx.addIssue({ code: "custom", path: ["deviceModel"], message: "Device model is required" });
    }
    if (data.requestType === "sd-card" && !data.sdCard) {
      ctx.addIssue({ code: "custom", path: ["sdCard", "scannerModel"], message: "SD card details are required" });
    }
  });

export const contactSchema = z.object({
  submissionId: submissionIdField,
  fullName: requiredText("Full name", 120),
  email: emailField,
  phone: optionalPhoneField,
  subject: requiredText("Subject", 160),
  message: requiredText("Message", 4000).refine((value) => value.length >= 10, "Add a little more detail"),
});

export const reviewSchema = z.object({
  submissionId: submissionIdField,
  name: requiredText("Name", 80),
  email: emailField,
  location: optionalText(80),
  rating: z.coerce.number({ error: "Choose a rating" }).int("Choose a rating").min(1, "Choose a rating").max(5, "Choose a rating"),
  text: requiredText("Review", 1500).refine((value) => value.length >= 10, "Add a little more detail"),
});

export type QuoteInput = z.output<typeof quoteSchema>;
export type ContactInput = z.output<typeof contactSchema>;
