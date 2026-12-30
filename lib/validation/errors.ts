import type { ZodError } from "zod";
import type { FieldErrors } from "@/lib/api/errors";

/** First message per field, keyed by dotted path. */
export function toFieldErrors(error: ZodError): FieldErrors {
  const result: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    result[key] ??= issue.message;
  }
  return result;
}
