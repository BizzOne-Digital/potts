import { adminRoute, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { cleanupUploads } from "@/lib/uploads/store";
import { settingsSchema } from "@/lib/validation/admin";
import { SiteSettings } from "@/models";

export const PUT = adminRoute(async (request) => {
  const input = parse(settingsSchema, await readJson(request));
  const previous = await SiteSettings.findOneAndUpdate({ key: "site" }, { $set: input }, { upsert: true }).lean();
  await cleanupUploads([previous?.logo, previous?.socialImage].filter((url) => url !== input.logo && url !== input.socialImage));
  revalidateContent("settings");
  return ok();
});
