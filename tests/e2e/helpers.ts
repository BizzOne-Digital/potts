import { randomUUID } from "node:crypto";
import { createServer, type Socket } from "node:net";
import { connectDb } from "@/lib/db/connect";
import { AdminSession } from "@/models";

export const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3100";
export const DB = process.env.MONGODB_URI ?? "";
if (!/^http:\/\/localhost:/.test(BASE) || !/127\.0\.0\.1.*_e2e$/.test(DB)) {
  throw new Error("End-to-end tests write data. They only run against localhost with a local database whose name ends in _e2e.");
}
export const ADMIN = { email: process.env.ADMIN_EMAIL ?? "", password: process.env.ADMIN_INITIAL_PASSWORD ?? "" };

/** A fresh address per caller keeps rate limits from one test out of another. */
export const randomIp = () => `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250) + 1).join(".")}`;

export function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json", "x-real-ip": randomIp(), ...headers }, body: JSON.stringify(body) });
}

/** Stops before writing anything if the server is running against another database. */
export async function assertSharedDatabase() {
  await connectDb();
  const before = await AdminSession.countDocuments();
  await login();
  if ((await AdminSession.countDocuments()) <= before) throw new Error("The server is not using the test database in MONGODB_URI.");
}

export async function login() {
  const response = await post("/api/admin/auth/login", ADMIN);
  if (!response.ok) throw new Error(`Login failed: ${response.status}`);
  const setCookie = response.headers.get("set-cookie") ?? "";
  const cookie = /potts_admin_session=[^;]{20,}/.exec(setCookie)?.[0] ?? "";
  const html = await (await fetch(`${BASE}/admin/settings`, { headers: { cookie } })).text();
  const csrf = /csrfToken\\?":\\?"([\w-]+)/.exec(html)?.[1] ?? "";
  if (!cookie || !csrf) throw new Error("Session cookie or CSRF token missing");
  const call = (method: string, path: string, body?: unknown) =>
    fetch(BASE + path, {
      method,
      headers: { cookie, "x-csrf-token": csrf, ...(body instanceof FormData || body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
    });
  return { cookie, csrf, setCookie, call };
}

export const quoteInput = (overrides: object = {}) => ({
  submissionId: randomUUID(), fullName: "Test Customer", email: "customer@example.com", phone: "443-555-0142", service: "scanner-programming",
  deviceBrand: "Uniden", deviceModel: "SDS100", state: "Maryland", city: "Towson", counties: "Baltimore County", agencies: "", requirements: "", notes: "", ...overrides,
});

/** Minimal SMTP server that records messages. */
export function startSmtp(port: number) {
  const messages: string[] = [];
  const server = createServer((socket: Socket) => {
    let data: string | null = null;
    let buffer = "";
    socket.on("error", () => {});
    socket.write("220 test\r\n");
    socket.on("data", (chunk) => {
      buffer += chunk.toString();
      for (let end = buffer.indexOf("\r\n"); end >= 0; end = buffer.indexOf("\r\n")) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (data !== null) {
          if (line === ".") {
            messages.push(data);
            data = null;
            socket.write("250 ok\r\n");
          } else data += `${line}\n`;
        } else if (/^DATA/i.test(line)) {
          data = "";
          socket.write("354 go\r\n");
        } else if (/^QUIT/i.test(line)) socket.end("221 bye\r\n");
        else socket.write("250 ok\r\n");
      }
    });
  });
  return new Promise<{ messages: string[]; stop: () => Promise<void> }>((resolve) =>
    server.listen(port, "127.0.0.1", () => resolve({ messages, stop: () => new Promise((done) => server.close(() => done())) })),
  );
}

export async function until<T>(check: () => Promise<T | null | undefined | false>, label: string) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const value = await check();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for ${label}`);
}
