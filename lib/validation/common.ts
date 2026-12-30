import { z } from "zod";
import { isAllowedImageUrl } from "@/lib/uploads/shared";

export const requiredText = (label: string, max: number) =>
  z.string({ error: `${label} is required` }).trim().min(1, `${label} is required`).max(max, `Keep this under ${max} characters`);

export const optionalText = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`).default("");

export const emailField = z
  .string({ error: "Email address is required" })
  .trim()
  .min(1, "Email address is required")
  .max(254, "Enter a valid email address")
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

function normalizeUsPhone(value: string) {
  const digits = value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) ? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}` : null;
}

export const phoneField = z
  .string({ error: "Phone number is required" })
  .trim()
  .min(1, "Phone number is required")
  .max(30, "Enter a valid phone number")
  .transform((value, ctx) => {
    const phone = normalizeUsPhone(value);
    if (!phone) {
      ctx.addIssue({ code: "custom", message: "Enter a valid 10-digit US phone number" });
      return z.NEVER;
    }
    return phone;
  });

export const optionalPhoneField = z.union([z.literal("").transform(() => ""), phoneField]).default("");

export const submissionIdField = z.uuid("Refresh the page and try again");

export const imageField = z
  .string()
  .trim()
  .refine((value) => value === "" || isAllowedImageUrl(value), "Upload an image instead of entering a link");

export const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
  .max(80, "Keep this under 80 characters");

export const centsField = z.number({ error: "Enter a price" }).int("Enter a valid price").min(0, "Enter a valid price").max(10_000_000, "Enter a lower price");

export const stringList = (maxItems: number, maxLength = 200) =>
  z.array(z.string().trim().min(1).max(maxLength)).max(maxItems, `Use ${maxItems} items or fewer`).default([]);
