import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/lib/env";

let transporter: Transporter | undefined;

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

/** Returns false when SMTP is not configured. Throws when delivery fails. */
export async function sendMail(mail: Mail) {
  const smtp = env.smtp;
  if (!smtp) return false;
  transporter ??= nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.auth,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  await transporter.sendMail({ from: smtp.from, ...mail, subject: mail.subject.replace(/[\r\n]+/g, " ") });
  return true;
}
