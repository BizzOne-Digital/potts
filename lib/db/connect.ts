import mongoose from "mongoose";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("MONGODB_URI is not configured.");
    this.name = "DatabaseNotConfiguredError";
  }
}

const globalCache = globalThis as typeof globalThis & { __mongoose?: Promise<typeof mongoose> };

/** Reuses one connection per server instance, including across hot reloads. */
export async function connectDb() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new DatabaseNotConfiguredError();
  if (!globalCache.__mongoose) {
    globalCache.__mongoose = mongoose.connect(uri, {
      bufferCommands: false,
      // Indexes are created by "npm run db:seed" instead of on every cold start.
      autoIndex: false,
      autoCreate: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
  }
  try {
    return await globalCache.__mongoose;
  } catch (error) {
    globalCache.__mongoose = undefined;
    throw error;
  }
}

export function isDuplicateKeyError(error: unknown) {
  return typeof error === "object" && error !== null && (error as { code?: unknown }).code === 11000;
}
