import { adminRoute, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { galleryOrderSchema } from "@/lib/validation/admin";
import { GalleryImage } from "@/models";

export const POST = adminRoute(async (request) => {
  const { ids } = parse(galleryOrderSchema, await readJson(request));
  await Promise.all(ids.map((id, index) => GalleryImage.updateOne({ _id: id }, { order: index + 1 })));
  revalidateContent("gallery");
  return ok();
});
