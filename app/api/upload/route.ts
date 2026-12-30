import { after } from "next/server";
import { ApiError } from "@/lib/api/errors";
import { adminRoute, ok, readJson } from "@/lib/api/handler";
import { isUploadFolder, MAX_UPLOAD_BYTES, parseUploadUrl } from "@/lib/uploads/shared";
import { cleanupUploads, storeUpload, sweepAbandonedUploads } from "@/lib/uploads/store";

export const POST = adminRoute(async (request) => {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_UPLOAD_BYTES + 100_000) throw new ApiError(413, "Images must be 8MB or smaller.");
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const folder = form?.get("folder");
  if (!(file instanceof File)) throw new ApiError(400, "Choose an image to upload.");
  if (typeof folder !== "string" || !isUploadFolder(folder)) throw new ApiError(400, "That upload folder is not allowed.");
  const stored = await storeUpload(file, folder);
  after(() => sweepAbandonedUploads().catch(() => console.error("[uploads] cleanup skipped")));
  return ok(stored, 201);
});

/** Discards an upload that was never saved to any content. Images in use are kept. */
export const DELETE = adminRoute(async (request) => {
  const body = (await readJson(request)) as { url?: unknown } | null;
  if (typeof body?.url !== "string" || !parseUploadUrl(body.url)) throw new ApiError(400, "Invalid image.");
  await cleanupUploads([body.url]);
  return ok();
});
