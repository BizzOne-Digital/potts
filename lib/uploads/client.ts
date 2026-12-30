import { reloadTo } from "@/lib/auth/navigate";
import { CSRF_HEADER } from "@/lib/auth/constants";
import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES, type UploadFolder } from "./shared";

/** Vercel functions reject request bodies above 4.5MB, so larger photos are resized in the browser first. */
const DIRECT_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_EDGE = 2400;

export function checkImageFile(file: File) {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) return "Choose a JPEG, PNG, WebP or AVIF image.";
  if (file.size > MAX_UPLOAD_BYTES) return "Images must be 8MB or smaller.";
  return null;
}

async function shrink(file: File) {
  if (file.size <= DIRECT_UPLOAD_BYTES) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.86, 0.7]) {
    // Browsers that cannot encode WebP return PNG, so the real type is read from the blob.
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
    if (blob && blob.type === "image/webp" && blob.size <= DIRECT_UPLOAD_BYTES) return new File([blob], file.name, { type: blob.type });
  }
  const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
  return jpeg && jpeg.size <= DIRECT_UPLOAD_BYTES ? new File([jpeg], file.name, { type: "image/jpeg" }) : file;
}

export async function uploadImage(file: File, folder: UploadFolder, csrfToken: string, onProgress: (percent: number) => void) {
  const prepared = await shrink(file).catch(() => file);
  const body = new FormData();
  body.set("file", prepared);
  body.set("folder", folder);
  return new Promise<string>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/upload");
    request.setRequestHeader(CSRF_HEADER, csrfToken);
    request.responseType = "json";
    request.upload.onprogress = (event) => event.lengthComputable && onProgress(Math.round((event.loaded / event.total) * 100));
    request.onload = () => {
      if (request.status === 401) reloadTo("/admin/login?expired=1");
      if (request.status === 201 && request.response?.url) resolve(request.response.url);
      else reject(new Error(request.response?.error ?? "The image could not be uploaded. Please try again."));
    };
    request.onerror = () => reject(new Error("Could not reach the server. Check your connection and try again."));
    request.send(body);
  });
}
