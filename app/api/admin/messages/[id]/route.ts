import { ApiError } from "@/lib/api/errors";
import { adminRoute, assertObjectId, ok, parse, readJson } from "@/lib/api/handler";
import { messageUpdateSchema } from "@/lib/validation/admin";
import { ContactMessage } from "@/models";

type Params = { id: string };

export const PATCH = adminRoute<Params>(async (request, { id }) => {
  const input = parse(messageUpdateSchema, await readJson(request));
  const result = await ContactMessage.updateOne({ _id: assertObjectId(id) }, { $set: input });
  if (!result.matchedCount) throw new ApiError(404, "That message no longer exists.");
  return ok({ id });
});

export const DELETE = adminRoute<Params>(async (_request, { id }) => {
  const result = await ContactMessage.deleteOne({ _id: assertObjectId(id) });
  if (!result.deletedCount) throw new ApiError(404, "That message no longer exists.");
  return ok();
});
