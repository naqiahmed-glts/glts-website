import { randomInt } from "node:crypto";
import { business, SITE_URL } from "@/content/business";
import { enquiryServices, getEnquiryService } from "@/content/services";
import { getProductById } from "@/lib/catalog";
import { createLimiter, enquiryEmail, parseEnquiry } from "@/lib/enquiry";
import { markEmailed, storeEnquiry } from "@/lib/enquiry-store";
import { MailNotConfigured, sendEnquiry } from "@/lib/mail";

// Leaves room for a slow mail server; see the timeouts in lib/mail.ts.
export const maxDuration = 60;

const MAX_BYTES = 32 * 1024;
const perVisitor = createLimiter(5, 10 * 60_000);
const overall = createLimiter(100, 60 * 60_000);

const contactInstead = `Please call ${business.phoneDisplay} or email ${business.emails[0]}.`;

async function readBody(request: Request): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const hosts = [request.headers.get("x-forwarded-host"), request.headers.get("host"), new URL(SITE_URL).host];
  try {
    return hosts.includes(new URL(origin).host);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const wantsJson = request.headers.get("accept")?.includes("application/json");
  const reply = (status: number, body: { ok: boolean; message: string; errors?: Record<string, string>; reference?: string }) =>
    wantsJson
      ? Response.json(body, { status })
      : // Plain form post, used when JavaScript is unavailable.
        new Response(null, {
          status: 303,
          headers: { Location: `/request-quote?result=${body.ok ? "sent" : body.errors ? "check" : "failed"}` },
        });

  if (!sameSite(request)) return reply(403, { ok: false, message: `This request could not be accepted. ${contactInstead}` });
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) {
    return reply(415, { ok: false, message: "Unsupported form format." });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  if (!perVisitor(ip)) {
    return reply(429, { ok: false, message: `Too many requests from your connection. Wait ten minutes and try again. ${contactInstead}` });
  }

  const raw = await readBody(request);
  if (raw === null) return reply(413, { ok: false, message: "The message is too long. Shorten it and try again." });
  const input = new URLSearchParams(raw);

  // Honeypot: hidden from people, often filled by bots.
  if (input.get("contact_url")) return reply(400, { ok: false, message: `Your enquiry was not sent. ${contactInstead}` });

  const parsed = parseEnquiry(input, enquiryServices.map((s) => s.slug));
  if (!parsed.ok) return reply(422, { ok: false, message: "Check the highlighted fields and try again.", errors: parsed.errors });

  const { enquiry } = parsed;
  let product;
  if (enquiry.type === "parts" && enquiry.productId) {
    let readable = true;
    product = await getProductById(enquiry.productId).catch(() => { readable = false; return undefined; });
    // If the catalog cannot be read, the enquiry still goes through with what the visitor typed.
    if (!product && readable) {
      return reply(422, { ok: false, message: "Check the highlighted fields and try again.", errors: { partNumber: "This catalog item is no longer listed. Enter the part number instead." } });
    }
    // The catalog record, not the browser, decides the part number.
    if (product) enquiry.fields.partNumber = product.partNumber || product.name;
  }

  if (!overall("all")) return reply(429, { ok: false, message: `The form is busy right now. ${contactInstead}` });

  const newReference = () => `GLTS-${randomInt(100_000, 1_000_000)}`;
  // Save first, so the enquiry survives a mail failure. Either copy is enough to count as received.
  let stored: string | false = false;
  try {
    stored = await storeEnquiry(enquiry, newReference);
  } catch (error) {
    console.error("Enquiry not saved:", error instanceof Error ? error.message : "unknown error");
  }

  const reference = stored || newReference();
  try {
    await sendEnquiry({
      ...enquiryEmail(enquiry, reference, { serviceName: getEnquiryService(enquiry.fields.service)?.name, product }),
      replyTo: enquiry.fields.email || undefined,
    });
    if (stored) await markEmailed(stored);
  } catch (error) {
    // Log the cause without the visitor's details.
    console.error(`Enquiry not emailed${stored ? `, but saved as ${stored}` : ""}:`, error instanceof Error ? error.message : "unknown error");
    if (!stored) {
      return reply(error instanceof MailNotConfigured ? 503 : 502, { ok: false, message: `Your enquiry was not sent because of a problem on our side. ${contactInstead}` });
    }
  }
  return reply(200, { ok: true, message: "Your enquiry has been sent.", reference });
}
