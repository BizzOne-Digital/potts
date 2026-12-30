import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { connectDb } from "@/lib/db/connect";
import { env } from "@/lib/env";
import { SITE_URL } from "@/lib/site";
import { AdminSession, AdminUser } from "@/models";
import { SESSION_COOKIE, SESSION_HOURS } from "./constants";

export interface AdminIdentity {
  userId: string;
  email: string;
  sessionId: string;
  csrfToken: string;
}

function keyed(purpose: string, value: string) {
  return createHmac("sha256", env.sessionSecret).update(`${purpose}:${value}`).digest("base64url");
}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production" && !SITE_URL.startsWith("http://localhost"),
};

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600_000);
  await AdminSession.create({ tokenHash: keyed("session", token), userId, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, { ...cookieOptions, expires: expiresAt });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await connectDb();
    await AdminSession.deleteOne({ tokenHash: keyed("session", token) });
  }
  store.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}

/** Database-backed session lookup, de-duplicated within one server render. */
export const getAdmin = cache(async (): Promise<AdminIdentity | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  await connectDb();
  const session = await AdminSession.findOne({ tokenHash: keyed("session", token), expiresAt: { $gt: new Date() } })
    .select("userId")
    .lean();
  if (!session) return null;
  const user = await AdminUser.findById(session.userId).select("email").lean();
  if (!user) return null;
  return {
    userId: String(user._id),
    email: user.email,
    sessionId: String(session._id),
    csrfToken: keyed("csrf", token),
  };
});

export async function requireAdminPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export function csrfMatches(admin: AdminIdentity, header: string | null) {
  if (!header) return false;
  const expected = Buffer.from(admin.csrfToken);
  const actual = Buffer.from(header);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** One-way identifier so raw visitor IPs are never stored. */
export function hashIdentifier(value: string) {
  return keyed("rate-limit", value).slice(0, 32);
}
