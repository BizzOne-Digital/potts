import { ApiError } from "@/lib/api/errors";
import { adminRoute, ok, parse, readJson } from "@/lib/api/handler";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { passwordChangeSchema } from "@/lib/validation/admin";
import { AdminSession, AdminUser } from "@/models";

export const POST = adminRoute(async (request, _params, admin) => {
  await enforceRateLimit("password", admin.userId, 10, 900);
  const input = parse(passwordChangeSchema, await readJson(request));
  const user = await AdminUser.findById(admin.userId).select("passwordHash").lean();
  if (!user || !(await verifyPassword(input.currentPassword, user.passwordHash))) {
    throw new ApiError(422, "Please check the highlighted fields.", { currentPassword: "That is not your current password" });
  }
  await AdminUser.updateOne({ _id: user._id }, { passwordHash: await hashPassword(input.newPassword) });
  // Any other signed-in device has to use the new password.
  await AdminSession.deleteMany({ userId: user._id, _id: { $ne: admin.sessionId } });
  return ok();
});
