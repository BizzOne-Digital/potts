import { ApiError } from "@/lib/api/errors";
import { adminRoute, assertObjectId, ok } from "@/lib/api/handler";
import { notifyContact } from "@/lib/email/notify";

export const POST = adminRoute<{ id: string }>(async (_request, { id }) => {
  const emailStatus = await notifyContact(assertObjectId(id));
  if (!emailStatus) throw new ApiError(404, "That message no longer exists.");
  return ok({ emailStatus });
});
