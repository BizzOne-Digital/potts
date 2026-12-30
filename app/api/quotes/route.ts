import { randomInt } from "node:crypto";
import { after } from "next/server";
import { ApiError } from "@/lib/api/errors";
import { ok, parse, publicRoute, readJson } from "@/lib/api/handler";
import { clientIp, enforceRateLimit } from "@/lib/api/rate-limit";
import { OTHER_SERVICE } from "@/lib/constants";
import { loadActiveServices } from "@/lib/data/public";
import { isDuplicateKeyError } from "@/lib/db/connect";
import { notifyQuote } from "@/lib/email/notify";
import { quoteSchema } from "@/lib/validation/public";
import { QuoteRequest } from "@/models";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const createReference = () => `PQ-${Array.from({ length: 7 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

export const POST = publicRoute(async (request) => {
  await enforceRateLimit("quote", clientIp(request), 6, 3600);
  const body = (await readJson(request)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") throw new ApiError(400, "Invalid request.");
  // Hidden field that people never see or fill in.
  if (body.companyWebsite) throw new ApiError(400, "We could not submit this request. Please call or email us instead.");

  const services = await loadActiveServices();
  const service = services.find((item) => item.slug === body.service);
  if (!service && body.service !== OTHER_SERVICE.slug) {
    throw new ApiError(422, "Please check the highlighted fields.", { service: "Select a service" });
  }
  const requestType = service?.requestType ?? "other";
  const input = parse(quoteSchema, { ...body, requestType, sdCard: requestType === "sd-card" ? body.sdCard : null });
  if (input.sdCard && service?.compatibility.length && !service.compatibility.includes(input.sdCard.scannerModel)) {
    throw new ApiError(422, "Please check the highlighted fields.", { "sdCard.scannerModel": "Select a compatible scanner" });
  }

  const { service: serviceSlug, ...fields } = input;
  let created;
  try {
    created = await QuoteRequest.create({
      ...fields,
      reference: createReference(),
      serviceSlug,
      serviceName: service?.name ?? OTHER_SERVICE.name,
    });
  } catch (error) {
    // A retry of a request that was already saved returns the original result.
    const existing = isDuplicateKeyError(error)
      ? await QuoteRequest.findOne({ submissionId: input.submissionId }).select("reference").lean()
      : null;
    if (!existing) throw error;
    return ok({ reference: existing.reference });
  }
  const id = String(created._id);
  after(() => notifyQuote(id, { acknowledge: true }));
  return ok({ reference: created.reference }, 201);
});
