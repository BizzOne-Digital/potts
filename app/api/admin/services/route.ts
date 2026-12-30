import { adminRoute, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { serviceSchema } from "@/lib/validation/admin";
import { Service } from "@/models";

export const POST = adminRoute(async (request) => {
  const input = parse(serviceSchema, await readJson(request));
  const created = await Service.create(input);
  revalidateContent("services");
  return ok({ id: String(created._id) }, 201);
});
