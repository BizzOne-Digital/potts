import { after } from "next/server";
import { ApiError } from "@/lib/api/errors";
import { ok, parse, publicRoute, readJson } from "@/lib/api/handler";
import { clientIp, enforceRateLimit } from "@/lib/api/rate-limit";
import { isDuplicateKeyError } from "@/lib/db/connect";
import { notifyReview } from "@/lib/email/notify";
import { reviewSchema } from "@/lib/validation/public";
import { Review } from "@/models";

/** Every review is saved as pending. Only an admin can publish it. */
export const POST = publicRoute(async (request) => {
  await enforceRateLimit("review", clientIp(request), 4, 3600);
  const body = (await readJson(request)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") throw new ApiError(400, "Invalid request.");
  if (body.companyWebsite) throw new ApiError(400, "We could not send this review. Please call or email us instead.");

  const input = parse(reviewSchema, body);
  try {
    const created = await Review.create(input);
    const id = String(created._id);
    after(() => notifyReview(id));
  } catch (error) {
    // Same submission id means the first attempt was already saved.
    if (!isDuplicateKeyError(error)) throw error;
  }
  return ok(undefined, 201);
});
