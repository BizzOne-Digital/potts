import { ApiError } from "@/lib/api/errors";
import { adminRoute, assertObjectId, ok } from "@/lib/api/handler";
import { notifyQuote } from "@/lib/email/notify";

export const POST = adminRoute<{ id: string }>(async (_request, { id }) => {
  const emailStatus = await notifyQuote(assertObjectId(id));
  if (!emailStatus) throw new ApiError(404, "That quote request no longer exists.");
  return ok({ emailStatus });
});
