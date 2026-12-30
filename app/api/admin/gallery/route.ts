import { adminRoute, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { galleryCreateSchema } from "@/lib/validation/admin";
import { GalleryImage } from "@/models";

export const POST = adminRoute(async (request) => {
  const input = parse(galleryCreateSchema, await readJson(request));
  const last = await GalleryImage.findOne().sort({ order: -1 }).select("order").lean();
  const created = await GalleryImage.create({ ...input, order: (last?.order ?? 0) + 1 });
  revalidateContent("gallery");
  return ok({ id: String(created._id) }, 201);
});
