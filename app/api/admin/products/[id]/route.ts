import { ApiError } from "@/lib/api/errors";
import { adminRoute, assertObjectId, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { cleanupUploads } from "@/lib/uploads/store";
import { productSchema } from "@/lib/validation/admin";
import { Product } from "@/models";

type Params = { id: string };

export const PATCH = adminRoute<Params>(async (request, { id }) => {
  const input = parse(productSchema, await readJson(request));
  const previous = await Product.findByIdAndUpdate(assertObjectId(id), input, { runValidators: true }).lean();
  if (!previous) throw new ApiError(404, "That product no longer exists.");
  await cleanupUploads(previous.images.filter((url) => !input.images.includes(url)));
  revalidateContent("products");
  return ok({ id });
});

export const DELETE = adminRoute<Params>(async (_request, { id }) => {
  const removed = await Product.findByIdAndDelete(assertObjectId(id)).lean();
  if (!removed) throw new ApiError(404, "That product no longer exists.");
  await cleanupUploads(removed.images);
  revalidateContent("products");
  return ok();
});
