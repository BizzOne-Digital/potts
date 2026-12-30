import { after } from "next/server";
import { ApiError } from "@/lib/api/errors";
import { ok, parse, publicRoute, readJson } from "@/lib/api/handler";
import { clientIp, enforceRateLimit } from "@/lib/api/rate-limit";
import { isDuplicateKeyError } from "@/lib/db/connect";
import { notifyContact } from "@/lib/email/notify";
import { contactSchema } from "@/lib/validation/public";
import { ContactMessage } from "@/models";

export const POST = publicRoute(async (request) => {
  await enforceRateLimit("contact", clientIp(request), 6, 3600);
  const body = (await readJson(request)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") throw new ApiError(400, "Invalid request.");
  if (body.companyWebsite) throw new ApiError(400, "We could not send this message. Please call or email us instead.");

  const input = parse(contactSchema, body);
  try {
    const created = await ContactMessage.create(input);
    const id = String(created._id);
    after(() => notifyContact(id));
  } catch (error) {
    // Same submission id means the first attempt was already saved.
    if (!isDuplicateKeyError(error)) throw error;
  }
  return ok(undefined, 201);
});
