import "server-only";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { CSRF_HEADER } from "@/lib/auth/constants";
import { csrfMatches, getAdmin, type AdminIdentity } from "@/lib/auth/session";
import { connectDb, DatabaseNotConfiguredError, isDuplicateKeyError } from "@/lib/db/connect";
import { toFieldErrors } from "@/lib/validation/errors";
import { ApiError } from "./errors";

const MAX_JSON_BYTES = 100_000;
const NO_STORE = { "Cache-Control": "no-store" };

export function ok<T extends object>(data?: T, status = 200) {
  return NextResponse.json({ success: true, ...data }, { status, headers: NO_STORE });
}

function toErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { success: false, error: error.message, fieldErrors: error.fieldErrors },
      { status: error.status, headers: { ...NO_STORE, ...error.headers } },
    );
  }
  if (isDuplicateKeyError(error)) {
    return NextResponse.json(
      { success: false, error: "A record with that URL slug already exists.", fieldErrors: { slug: "Already in use" } },
      { status: 409, headers: NO_STORE },
    );
  }
  // Log the type and message only. Request bodies can contain customer details.
  const summary = error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error";
  console.error("[api]", error instanceof DatabaseNotConfiguredError ? error.message : summary);
  return NextResponse.json(
    { success: false, error: "Something went wrong on our side. Please try again." },
    { status: 500, headers: NO_STORE },
  );
}

function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  let originHost: string | null = null;
  try {
    originHost = new URL(origin).host;
  } catch {
    // An opaque or malformed origin is rejected below.
  }
  if (!host || originHost !== host) throw new ApiError(403, "Request origin not allowed.");
}

type Context<P> = { params: Promise<P> };
const SAFE_METHODS = new Set(["GET", "HEAD"]);

export function publicRoute<P = Record<string, never>>(
  handler: (request: Request, params: P) => Promise<Response>,
) {
  return async (request: Request, context: Context<P>) => {
    try {
      if (!SAFE_METHODS.has(request.method)) assertSameOrigin(request);
      return await handler(request, await context.params);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

/** Requires a valid session on every call, plus origin and CSRF checks on writes. */
export function adminRoute<P = Record<string, never>>(
  handler: (request: Request, params: P, admin: AdminIdentity) => Promise<Response>,
) {
  return publicRoute<P>(async (request, params) => {
    const admin = await getAdmin();
    if (!admin) throw new ApiError(401, "Your session has expired. Please sign in again.");
    if (!SAFE_METHODS.has(request.method) && !csrfMatches(admin, request.headers.get(CSRF_HEADER))) {
      throw new ApiError(403, "Security check failed. Refresh the page and try again.");
    }
    await connectDb();
    return handler(request, params, admin);
  });
}

export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_JSON_BYTES) throw new ApiError(413, "That request is too large.");
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(400, "Invalid request.");
  }
}

export function parse<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ApiError(422, "Please check the highlighted fields.", toFieldErrors(result.error));
  }
  return result.data;
}

export function assertObjectId(id: string) {
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new ApiError(404, "Not found.");
  return id;
}
