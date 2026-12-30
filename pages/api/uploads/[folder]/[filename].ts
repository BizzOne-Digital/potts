import type { NextApiRequest, NextApiResponse } from "next";
import { connectDb } from "@/lib/db/connect";
import { isUploadFilename, isUploadFolder } from "@/lib/uploads/shared";
import { StoredUpload } from "@/models";

/** A Pages API route because App Router handlers always strip Content-Length from responses. */
export const config = { api: { bodyParser: false, responseLimit: false } };

export default async function handler(request: NextApiRequest, response: NextApiResponse) {
  const fail = (status: number, message: string) => response.status(status).setHeader("Cache-Control", "no-store").send(message);
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    return fail(405, "Method not allowed");
  }
  const { folder, filename } = request.query;
  if (typeof folder !== "string" || typeof filename !== "string" || !isUploadFolder(folder) || !isUploadFilename(filename)) {
    return fail(404, "Not found");
  }
  try {
    await connectDb();
    const upload = await StoredUpload.findOne({ folder, filename }).select("data mimeType");
    if (!upload) return fail(404, "Not found");
    response.setHeader("Content-Type", upload.mimeType);
    response.setHeader("Content-Length", upload.data.length);
    response.setHeader("Content-Disposition", "inline");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
    // Filenames are never reused, so browsers and the CDN can keep them for a year.
    response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return response.status(200).send(upload.data);
  } catch (error) {
    console.error("[uploads]", error instanceof Error ? error.name : "Unknown error");
    return fail(503, "Temporarily unavailable");
  }
}
