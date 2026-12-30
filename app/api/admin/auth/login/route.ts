import { ApiError } from "@/lib/api/errors";
import { ok, parse, publicRoute, readJson } from "@/lib/api/handler";
import { clientIp, enforceRateLimit } from "@/lib/api/rate-limit";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/admin";
import { AdminUser } from "@/models";

// Unknown accounts take as long as known ones, so timing does not reveal valid emails.
let decoyHash: Promise<string> | undefined;

export const POST = publicRoute(async (request) => {
  const ip = clientIp(request);
  await enforceRateLimit("login-ip", ip, 10, 900);
  const { email, password } = parse(loginSchema, await readJson(request));
  await enforceRateLimit("login-account", email, 30, 900);

  const user = await AdminUser.findOne({ email }).select("passwordHash").lean();
  const valid = await verifyPassword(password, user?.passwordHash ?? (await (decoyHash ??= hashPassword("decoy"))));
  if (!user || !valid) throw new ApiError(401, "Incorrect email or password.");

  await destroySession();
  await createSession(String(user._id));
  await AdminUser.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
  return ok();
});
