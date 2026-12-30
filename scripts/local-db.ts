import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";

/** Development only: a real MongoDB server with data kept in .local-db. */
const dbPath = resolve(".local-db");
mkdirSync(dbPath, { recursive: true });
const port = Number(process.env.LOCAL_DB_PORT ?? 27018);

const server = await MongoMemoryServer.create({
  instance: { port, dbPath, storageEngine: "wiredTiger", dbName: "potts" },
  binary: { version: process.env.MONGOMS_VERSION ?? "8.2.6" },
});
console.log(`MongoDB ready: mongodb://127.0.0.1:${port}/potts`);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => void server.stop({ doCleanup: false }).then(() => process.exit(0)));
}
