import "server-only";

function read(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export const env = {
  get mongoUri() {
    return read("MONGODB_URI");
  },
  get sessionSecret(): string {
    const secret = read("SESSION_SECRET");
    if (!secret || secret.length < 32) {
      throw new Error("SESSION_SECRET must be set to at least 32 characters.");
    }
    return secret;
  },
  get adminEmail() {
    return read("ADMIN_EMAIL");
  },
  /** Returns null when SMTP is not fully configured. */
  get smtp() {
    const host = read("SMTP_HOST");
    const from = read("EMAIL_FROM");
    if (!host || !from) return null;
    const port = Number(read("SMTP_PORT") ?? 587);
    const user = read("SMTP_USER");
    const pass = read("SMTP_PASS");
    const secure = (read("SMTP_SECURE") ?? String(port === 465)) === "true";
    return { host, port, secure, from, auth: user && pass ? { user, pass } : undefined };
  },
  get customerAck() {
    return read("EMAIL_CUSTOMER_ACK") === "true";
  },
};
