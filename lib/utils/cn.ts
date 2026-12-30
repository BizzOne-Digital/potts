import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Registers the custom font sizes so they are not mistaken for text colors. */
const twMerge = extendTailwindMerge({ extend: { theme: { text: ["display", "title"] } } });

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
