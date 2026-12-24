import { describe, expect, it } from "vitest";
import { clean, createLimiter, enquiryEmail, parseEnquiry } from "../src/lib/enquiry";

const slugs = ["chiller-repair-maintenance"];
const parse = (o: Record<string, string>) => parseEnquiry(new URLSearchParams(o), slugs);
const errorsOf = (o: Record<string, string>) => {
  const r = parse(o);
  return r.ok ? [] : Object.keys(r.errors).sort();
};
const service = { type: "service", name: "Test", phone: "+92 21 1234567", service: slugs[0], city: "Karachi", message: "Chiller trips on high pressure" };

describe("enquiry validation", () => {
  it("accepts phone-only and email-only contacts", () => {
    expect(parse(service).ok).toBe(true);
    expect(parse({ ...service, phone: "", email: "a@b.co" }).ok).toBe(true);
  });
  it("requires the right fields for each type", () => {
    expect(errorsOf({ type: "service" })).toEqual(["city", "email", "message", "name", "service"]);
    expect(errorsOf({ type: "parts" })).toEqual(["email", "name", "partNumber", "quantity"]);
    expect(errorsOf({ type: "project" })).toEqual(["city", "email", "message", "name"]);
    expect(errorsOf({ type: "other" })).toEqual(["type"]);
  });
  it("rejects bad emails, phones, quantities and long input", () => {
    expect(errorsOf({ ...service, email: "a@b.co, c@d.co" })).toEqual(["email"]);
    expect(errorsOf({ ...service, phone: "call me" })).toEqual(["phone"]);
    expect(errorsOf({ type: "parts", name: "T", email: "a@b.co", partNumber: "1", quantity: "0" })).toEqual(["quantity"]);
    expect(errorsOf({ ...service, message: "x".repeat(4001) })).toEqual(["message"]);
  });
  it("removes line breaks that could inject mail headers", () => {
    expect(clean("A\r\nBcc: x@y.z")).toBe("A Bcc: x@y.z");
    expect(clean("a\r\nb\u0000", true)).toBe("a\nb");
  });
  it("builds the email", () => {
    const r = parse(service);
    if (!r.ok) throw new Error();
    const mail = enquiryEmail(r.enquiry, "GLTS-1", { serviceName: "Chiller Repair" });
    expect(mail.subject).toBe("[GLTS-1] Service enquiry: Chiller Repair");
    expect(mail.text).toContain("Chiller trips on high pressure");
  });
});

it("limits repeated requests, then resets", () => {
  const allow = createLimiter(2, 1000);
  expect([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 2), allow("a", 1001)]).toEqual([true, true, false, true, true]);
});
