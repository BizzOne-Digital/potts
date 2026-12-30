import { adminRoute, ok } from "@/lib/api/handler";
import { destroySession } from "@/lib/auth/session";

export const POST = adminRoute(async () => {
  await destroySession();
  return ok();
});
