import { ApiError } from "@/lib/api/errors";
import { adminRoute, assertObjectId, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { reviewUpdateSchema } from "@/lib/validation/admin";
import { Review } from "@/models";

type Params = { id: string };

/** Only the status can change. The customer's words and rating are never edited. */
export const PATCH = adminRoute<Params>(async (request, { id }) => {
  const input = parse(reviewUpdateSchema, await readJson(request));
  const result = await Review.updateOne({ _id: assertObjectId(id) }, { $set: input });
  if (!result.matchedCount) throw new ApiError(404, "That review no longer exists.");
  revalidateContent("reviews");
  return ok({ id });
});

export const DELETE = adminRoute<Params>(async (_request, { id }) => {
  const result = await Review.deleteOne({ _id: assertObjectId(id) });
  if (!result.deletedCount) throw new ApiError(404, "That review no longer exists.");
  revalidateContent("reviews");
  return ok();
});
