/** Enquiry rules shared by the route handler and tests. Pure functions only. */
export const enquiryTypes = ["service", "parts", "project"] as const;
export type EnquiryType = (typeof enquiryTypes)[number];
export const isEnquiryType = (v: unknown): v is EnquiryType => enquiryTypes.includes(v as EnquiryType);

export type Fields = Record<string, string>;
export type Enquiry = { type: EnquiryType; fields: Fields; productId: string };

const LIMITS: Record<string, number> = {
  name: 100, company: 120, email: 200, phone: 40, city: 120, service: 80, equipmentType: 120,
  model: 120, serial: 120, partNumber: 120, quantity: 6, message: 4000, productId: 60,
};

/** Drops control characters; single-line fields also lose line breaks. */
export function clean(value: unknown, multiline = false): string {
  if (typeof value !== "string") return "";
  const text = value.replace(/\r\n?/g, "\n");
  return (multiline ? text.replace(/[^\P{Cc}\n\t]/gu, "") : text.replace(/\p{Cc}+/gu, " ")).trim();
}

export function parseEnquiry(
  input: URLSearchParams,
  serviceSlugs: string[],
): { ok: true; enquiry: Enquiry } | { ok: false; errors: Fields } {
  const errors: Fields = {};
  const rawType = input.get("type");
  if (!isEnquiryType(rawType)) return { ok: false, errors: { type: "Choose what you need a quote for." } };
  const type = rawType;

  const f: Fields = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    f[key] = clean(input.get(key), key === "message");
    if (f[key].length > max) errors[key] = `Keep this under ${max} characters.`;
  }

  if (!f.name) errors.name = "Enter your name.";
  if (!f.email && !f.phone) errors.email = "Enter an email address or a phone number.";
  if (f.email && !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(f.email)) {
    errors.email = "Enter a valid email address, such as name@company.com.";
  }
  if (f.phone && (!/^[+\d][\d\s().-]*$/.test(f.phone) || f.phone.replace(/\D/g, "").length < 7)) {
    errors.phone = "Enter a valid phone number, including the area code.";
  }

  if (type === "service") {
    if (!serviceSlugs.includes(f.service)) errors.service = "Choose a service.";
    if (!f.city) errors.city = "Enter the city or site location.";
  }
  if (type === "project" && !f.city) errors.city = "Enter the project location.";
  if (type === "parts") {
    if (!f.partNumber) errors.partNumber = "Enter a part number, or describe the part.";
    if (!/^[1-9]\d{0,5}$/.test(f.quantity)) errors.quantity = "Enter a quantity of 1 or more.";
  } else if (f.message.length < 10) {
    errors.message = "Describe what you need in a sentence or two.";
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  const { productId, ...fields } = f;
  return { ok: true, enquiry: { type, fields, productId } };
}

const LABELS: [string, string][] = [
  ["name", "Name"], ["company", "Company"], ["email", "Email"], ["phone", "Phone"], ["city", "City / site"],
  ["service", "Service"], ["partNumber", "Part number"], ["quantity", "Quantity"],
  ["equipmentType", "Equipment / project type"], ["model", "Equipment model"], ["serial", "Equipment serial"],
];

export function enquiryEmail(
  { type, fields }: Enquiry,
  reference: string,
  context: { serviceName?: string; product?: { id: string; name: string; partNumber: string } } = {},
) {
  const kind = { service: "Service enquiry", parts: "Parts enquiry", project: "Project enquiry" }[type];
  const values: Fields = { ...fields, service: type === "service" ? (context.serviceName ?? fields.service) : "" };
  const topic = context.product?.partNumber || (type === "parts" ? fields.partNumber : values.service) || fields.city;
  const lines = LABELS.filter(([key]) => values[key]).map(([key, label]) => `${label}: ${values[key]}`);
  if (context.product) lines.push(`Catalog item: ${context.product.name} (${context.product.id})`);
  return {
    subject: `[${reference}] ${kind}: ${topic}`.slice(0, 180),
    text: [`${kind} from the GLTS website`, `Reference: ${reference}`, "", ...lines, "", "Message:", fields.message || "(none)"].join("\n"),
  };
}

/** Fixed-window limiter held in memory. On Vercel each function instance counts separately, so the Firewall rule in docs/deployment.md is the main limit. */
export function createLimiter(limit: number, windowMs: number, maxKeys = 5000) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (key: string, now = Date.now()): boolean => {
    const entry = hits.get(key);
    if (entry && entry.resetAt > now) return ++entry.count <= limit;
    if (hits.size >= maxKeys) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      if (hits.size >= maxKeys) hits.delete(hits.keys().next().value!);
    }
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  };
}
