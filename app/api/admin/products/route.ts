import { adminRoute, ok, parse, readJson } from "@/lib/api/handler";
import { revalidateContent } from "@/lib/cache/tags";
import { productSchema } from "@/lib/validation/admin";
import { Product } from "@/models";

export const POST = adminRoute(async (request) => {
  const input = parse(productSchema, await readJson(request));
  const created = await Product.create(input);
  revalidateContent("products");
  return ok({ id: String(created._id) }, 201);
});
