import "server-only";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { ApiError } from "@/lib/api/errors";
import { slugify } from "@/lib/utils/format";
import { GalleryImage, PageContent, Product, Service, SiteSettings, StoredUpload } from "@/models";
import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES, parseUploadUrl, type UploadFolder } from "./shared";
import { detectImage } from "./signature";

export async function storeUpload(file: File, folder: UploadFolder) {
  if (file.size === 0) throw new ApiError(400, "That file is empty.");
  if (file.size > MAX_UPLOAD_BYTES) throw new ApiError(413, "Images must be 8MB or smaller.");
  const data = Buffer.from(await file.arrayBuffer());
  const detected = detectImage(data);
  const claimedOk = (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type);
  if (!claimedOk || !detected || detected.mimeType !== file.type) {
    throw new ApiError(415, "Upload a JPEG, PNG, WebP or AVIF image.");
  }
  // Decoding the header rejects files that only carry a valid signature.
  const metadata = await sharp(data, { limitInputPixels: 60_000_000 }).metadata().catch(() => null);
  if (!metadata?.width || !metadata.height) throw new ApiError(415, "That image could not be read.");

  const base = slugify(file.name.replace(/\.[^.]*$/, "")).slice(0, 40).replace(/-+$/, "") || "image";
  const filename = `${base}-${randomBytes(12).toString("hex")}.${detected.extension}`;
  await StoredUpload.create({ folder, filename, mimeType: detected.mimeType, size: data.length, data });
  return { url: `/api/uploads/${folder}/${filename}`, filename, size: data.length, folder };
}

/** Every image URL currently used by site content. */
async function referencedUrls() {
  const [services, products, gallery, settings, pages] = await Promise.all([
    Service.find().select("image -_id").lean(),
    Product.find().select("images -_id").lean(),
    GalleryImage.find().select("url -_id").lean(),
    SiteSettings.find().select("logo socialImage -_id").lean(),
    PageContent.find().select("data -_id").lean(),
  ]);
  return new Set<string | null | undefined>([
    ...services.map((item) => item.image),
    ...products.flatMap((item) => item.images),
    ...gallery.map((item) => item.url),
    ...settings.flatMap((item) => [item.logo, item.socialImage]),
    ...pages.flatMap((item) => Object.values(item.data ?? {})),
  ]);
}

/** Deletes stored images nothing points to any more. Call only after the content update has succeeded. */
export async function cleanupUploads(urls: Iterable<string | null | undefined>) {
  const uploads = [...new Set(urls)].flatMap((url) => {
    const upload = url ? parseUploadUrl(url) : null;
    return upload ? [{ url, ...upload }] : [];
  });
  if (!uploads.length) return;
  const inUse = await referencedUrls();
  for (const { url, folder, filename } of uploads) {
    if (!inUse.has(url)) await StoredUpload.deleteOne({ folder, filename });
  }
}

/**
 * Removes images that were uploaded but never saved, for example when a tab was closed.
 * The one-day limit is longer than an admin session, so no open form can still need them.
 */
export async function sweepAbandonedUploads() {
  const cutoff = new Date(Date.now() - 24 * 3600_000);
  const old = await StoredUpload.find({ createdAt: { $lt: cutoff } }).select("folder filename -_id").lean();
  await cleanupUploads(old.map(({ folder, filename }) => `/api/uploads/${folder}/${filename}`));
}
