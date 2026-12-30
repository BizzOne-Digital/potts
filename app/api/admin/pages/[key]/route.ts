import { ApiError } from "@/lib/api/errors";
import { adminRoute, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { isPageKey, pageFields } from "@/lib/content/definitions";
import { pageSchema } from "@/lib/content/validate";
import { cleanupUploads } from "@/lib/uploads/store";
import { PageContent } from "@/models";

export const PUT = adminRoute<{ key: string }>(async (request, { key }) => {
  if (!isPageKey(key)) throw new ApiError(404, "That page does not exist.");
  const data = parse(pageSchema(key), await readJson(request));
  const previous = await PageContent.findOneAndUpdate({ key }, { $set: { data } }, { upsert: true }).lean();
  const replaced = Object.entries(pageFields(key))
    .filter(([, field]) => field.type === "image")
    .map(([name]) => previous?.data?.[name])
    .filter((url) => url && !Object.values(data).includes(url));
  await cleanupUploads(replaced);
  revalidateContent("pages");
  return ok({ key });
});
