import { MIN_PASSWORD_LENGTH } from "@/lib/auth/constants";
import { hashPassword } from "@/lib/auth/password";
import { AdminSession, AdminUser } from "@/models";
import { run } from "./lib";

/** Reads credentials from the environment so they never appear in shell history or output. */
void run(async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD ?? "";
  if (!email) throw new Error("Set ADMIN_EMAIL first.");
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Set ADMIN_INITIAL_PASSWORD to at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  await AdminUser.createIndexes();
  const existing = await AdminUser.findOne({ email });
  if (existing && !process.argv.includes("--reset")) {
    console.log("Admin account already exists. Nothing changed. Use --reset to set a new password.");
    return;
  }
  const passwordHash = await hashPassword(password);
  if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    await AdminSession.deleteMany({ userId: existing._id });
    console.log("Password reset and all sessions signed out.");
  } else {
    await AdminUser.create({ email, passwordHash });
    console.log("Admin account created.");
  }
  console.log("Remove ADMIN_INITIAL_PASSWORD from your environment now.");
});
