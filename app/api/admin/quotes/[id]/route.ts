import { ApiError } from "@/lib/api/errors";
import { adminRoute, assertObjectId, ok, parse, readJson } from "@/lib/api/handler";
import { quoteUpdateSchema } from "@/lib/validation/admin";
import { QuoteRequest } from "@/models";

type Params = { id: string };

export const PATCH = adminRoute<Params>(async (request, { id }) => {
  const input = parse(quoteUpdateSchema, await readJson(request));
  const result = await QuoteRequest.updateOne({ _id: assertObjectId(id) }, { $set: input }, { runValidators: true });
  if (!result.matchedCount) throw new ApiError(404, "That quote request no longer exists.");
  return ok({ id });
});

export const DELETE = adminRoute<Params>(async (_request, { id }) => {
  const result = await QuoteRequest.deleteOne({ _id: assertObjectId(id) });
  if (!result.deletedCount) throw new ApiError(404, "That quote request no longer exists.");
  return ok();
});
