import mongoose from "mongoose";
import { connectDb } from "@/lib/db/connect";

/** Runs a database task, always closes the connection, and exits non-zero on failure. */
export async function run(task: () => Promise<void>) {
  try {
    await connectDb();
    await task();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
