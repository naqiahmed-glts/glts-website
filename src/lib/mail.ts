import "server-only";
import nodemailer from "nodemailer";
import { business } from "@/content/business";

export class MailNotConfigured extends Error {}

export async function sendEnquiry(mail: { subject: string; text: string; replyTo?: string }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, ENQUIRY_FROM, ENQUIRY_TO } = process.env;
  if (!SMTP_HOST || !ENQUIRY_FROM) throw new MailNotConfigured("SMTP_HOST and ENQUIRY_FROM must be set");
  const port = Number(SMTP_PORT || 465);
  const local = SMTP_HOST === "localhost" || SMTP_HOST === "127.0.0.1";
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465 && !local,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  const to = (ENQUIRY_TO || business.emails.join(",")).split(",").map((a) => a.trim()).filter(Boolean);
  const info = await transport.sendMail({
    from: { name: "GLTS website", address: ENQUIRY_FROM },
    to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    text: mail.text,
  });
  if (!info.accepted.length) throw new Error("The mail server accepted no recipients");
  if (info.rejected.length) console.error(`Enquiry mail: ${info.rejected.length} recipient(s) rejected`);
}
