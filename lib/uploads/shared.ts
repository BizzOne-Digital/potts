/** Upload rules shared by the browser, API and models. No server-only imports here. */
export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;

const FILENAME = /^[a-z0-9][a-z0-9-]{0,120}\.(?:jpg|png|webp|avif)$/;
const UPLOAD_URL = /^\/api\/uploads\/([a-z]+)\/([a-z0-9.-]+)$/;
const BUNDLED_URL = /^\/(?:images|brand)\/[a-z0-9-]+\.(?:webp|jpg|png|svg)$/;

export const PLACEHOLDER_IMAGE = "/images/placeholder.webp";

export function isUploadFolder(value: string): value is UploadFolder {
  return (UPLOAD_FOLDERS as readonly string[]).includes(value);
}

export function isUploadFilename(value: string) {
  return FILENAME.test(value);
}

export function parseUploadUrl(url: string) {
  const match = UPLOAD_URL.exec(url);
  if (!match || !isUploadFolder(match[1]) || !isUploadFilename(match[2])) return null;
  return { folder: match[1], filename: match[2] };
}

export function isAllowedImageUrl(url: string) {
  return BUNDLED_URL.test(url) || parseUploadUrl(url) !== null;
}

/** Missing, external and legacy local-path values fall back to a safe image. */
export function resolveImage(url: string | null | undefined, fallback: string = PLACEHOLDER_IMAGE) {
  if (!url) return fallback;
  return isAllowedImageUrl(url) ? url : PLACEHOLDER_IMAGE;
}
