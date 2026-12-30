import { z } from "zod";
import { imageField } from "@/lib/validation/common";
import { pageFields, type PageKey } from "./definitions";

export function pageSchema(key: PageKey) {
  const shape = Object.fromEntries(
    Object.entries(pageFields(key)).map(([name, field]) => [
      name,
      field.type === "image"
        ? imageField
        : z.string().trim().min(1, "This cannot be empty").max(field.max ?? 1200, `Keep this under ${field.max ?? 1200} characters`),
    ]),
  );
  return z.object(shape) as z.ZodType<Record<string, string>>;
}
