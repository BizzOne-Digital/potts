import { ApiError } from "@/lib/api/errors";
import { adminRoute, assertObjectId, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { cleanupUploads } from "@/lib/uploads/store";
import { galleryUpdateSchema } from "@/lib/validation/admin";
import { GalleryImage } from "@/models";

type Params = { id: string };

export const PATCH = adminRoute<Params>(async (request, { id }) => {
  const input = parse(galleryUpdateSchema, await readJson(request));
  const previous = await GalleryImage.findByIdAndUpdate(assertObjectId(id), { $set: input }, { runValidators: true }).lean();
  if (!previous) throw new ApiError(404, "That image no longer exists.");
  if (input.url && input.url !== previous.url) await cleanupUploads([previous.url]);
  revalidateContent("gallery");
  return ok({ id });
});

export const DELETE = adminRoute<Params>(async (_request, { id }) => {
  const removed = await GalleryImage.findByIdAndDelete(assertObjectId(id)).lean();
  if (!removed) throw new ApiError(404, "That image no longer exists.");
  await cleanupUploads([removed.url]);
  revalidateContent("gallery");
  return ok();
});
