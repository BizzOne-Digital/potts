import { ApiError } from "@/lib/api/errors";
import { adminRoute, assertObjectId, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { cleanupUploads } from "@/lib/uploads/store";
import { serviceSchema } from "@/lib/validation/admin";
import { Product, Service } from "@/models";

type Params = { id: string };

export const PATCH = adminRoute<Params>(async (request, { id }) => {
  const input = parse(serviceSchema, await readJson(request));
  const previous = await Service.findByIdAndUpdate(assertObjectId(id), input, { runValidators: true }).lean();
  if (!previous) throw new ApiError(404, "That service no longer exists.");
  if (previous.slug !== input.slug) {
    await Product.updateMany({ serviceSlug: previous.slug }, { serviceSlug: input.slug });
  }
  if (previous.image !== input.image) await cleanupUploads([previous.image]);
  revalidateContent("services", "products");
  return ok({ id });
});

export const DELETE = adminRoute<Params>(async (_request, { id }) => {
  const removed = await Service.findByIdAndDelete(assertObjectId(id)).lean();
  if (!removed) throw new ApiError(404, "That service no longer exists.");
  await Product.updateMany({ serviceSlug: removed.slug }, { serviceSlug: "" });
  await cleanupUploads([removed.image]);
  revalidateContent("services", "products");
  return ok();
});
