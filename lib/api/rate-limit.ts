import "server-only";
import { connectDb, isDuplicateKeyError } from "@/lib/db/connect";
import { hashIdentifier } from "@/lib/auth/session";
import { RateLimit } from "@/models";
import { ApiError } from "./errors";

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return request.headers.get("x-real-ip")?.trim() || forwarded || "unknown";
}

/** Fixed-window counter in MongoDB, so limits hold across serverless instances. */
export async function enforceRateLimit(scope: string, identifier: string, limit: number, windowSeconds: number) {
  await connectDb();
  const windowMs = windowSeconds * 1000;
  const windowIndex = Math.floor(Date.now() / windowMs);
  const windowEnd = (windowIndex + 1) * windowMs;
  const id = `${scope}:${hashIdentifier(identifier)}:${windowIndex}`;
  const increment = () =>
    RateLimit.findOneAndUpdate(
      { _id: id },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowEnd) } },
      { upsert: true, returnDocument: "after" },
    ).lean();
  const entry = await increment().catch((error) => {
    // Two first requests can race on the upsert; the second attempt finds the document.
    if (isDuplicateKeyError(error)) return increment();
    throw error;
  });
  if (entry && entry.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((windowEnd - Date.now()) / 1000));
    throw new ApiError(429, "Too many attempts. Please wait a while and try again.", undefined, {
      "Retry-After": String(retryAfter),
    });
  }
}
