/** CRM rules shared by the server, the forms and the tests. Pure functions only. */
export type TaxType = "gst" | "srb" | "none";
export type DocumentKind = "quotation" | "invoice";
export type Item = { quantity: number; description: string; unit: string; price: number; product_id?: string };
export type Rates = { tax: number; incomeWht: number; salesWht: number };

export const taxTypes: Record<TaxType, { label: string; short: string; rate: number; example: string }> = {
  gst: { label: "GST (goods)", short: "GST", rate: 18, example: "226-1226" },
  srb: { label: "SRB (services)", short: "SRB", rate: 15, example: "S-149" },
  none: { label: "Cash / no tax", short: "Cash", rate: 0, example: "C-1" },
};

export const quotationStatuses = { draft: "Draft", sent: "Sent", accepted: "Accepted", rejected: "Rejected" } as const;

export const stockKinds = { opening: "Opening stock", purchase: "Bought", returned: "Returned to stock", used: "Used or given out", correction: "Count correction", invoice: "Invoice" } as const;

/** Suggestions only: any other category can be typed. */
export const expenseCategories = ["Purchases and materials", "Subcontractors", "Petrol", "Transport", "Meals and entertainment", "Office rent", "Electricity, phone and internet", "Vehicle", "Taxes (FBR, SRB)", "Bank charges", "Commission", "Donations", "Medical", "Marketing", "Other"];
export const incomeCategories = ["Advance from client", "Service income", "Owner's money in", "Other income"];

/** To the nearest rupee, half up. toFixed first, because 0.18 × 25 and the like are not exact in binary. */
export const rupees = (n: number) => Math.round(Number(n.toFixed(4)));

export function lineAmounts(item: Item, taxRate: number) {
  const value = rupees(item.quantity * item.price);
  const tax = rupees((value * taxRate) / 100);
  return { value, tax, total: value + tax };
}

export function totals(items: Item[], rates: Rates) {
  const lines = items.map((item) => lineAmounts(item, rates.tax));
  const subtotal = lines.reduce((sum, l) => sum + l.value, 0);
  const tax = lines.reduce((sum, l) => sum + l.tax, 0);
  const total = subtotal + tax;
  const income_wht = rupees((total * rates.incomeWht) / 100);
  const sales_wht = rupees((tax * rates.salesWht) / 100);
  return { lines, subtotal, tax, total, income_wht, sales_wht, receivable: total - income_wht - sales_wht };
}

/** The running part of a number: 214-0926 → 214, S-143 → 143. Zero if there is none. */
export const sequenceOf = (number: string) => Number(number.match(/\d{1,9}/)?.[0] ?? 0);

/** The next number in GLTS's own style, or empty when there is no earlier one to follow. */
export function nextNumber(kind: DocumentKind, tax: TaxType, last: number, date: string) {
  if (!last) return "";
  const [year, month] = date.split("-");
  if (kind === "quotation") return `${last + 1}-000-${year}`;
  if (tax === "gst") return `${last + 1}-${month}${year.slice(2)}`;
  return `${tax === "srb" ? "S" : "C"}-${last + 1}`;
}

export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());
export const isDate = (s: string) => /^20\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
export const isMonth = (s: string) => isDate(`${s}-01`);
export const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
export function addMonths(month: string, by: number) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}
export const showDate = (date: string | null) => (date ? new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "");
export const showMonth = (month: string) => new Date(`${month.slice(0, 7)}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
export const money = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

/** Reads "1,200.50". Null if it is not a plain amount. */
export function parseMoney(text: string): number | null {
  const plain = text.replace(/[,\s]/g, "");
  return /^-?\d{1,11}(\.\d{1,2})?$/.test(plain) ? Number(plain) : null;
}

const ONES = "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen".split(" ");
const TENS = "Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety".split(" ");
function hundreds(n: number): string {
  const rest = n % 100;
  const small = rest < 20 ? (rest ? ONES[rest] : "") : [TENS[Math.floor(rest / 10) - 2], rest % 10 ? ONES[rest % 10] : ""].filter(Boolean).join(" ");
  return [n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred` : "", small].filter(Boolean).join(" and ");
}
/** As written on GLTS invoices: Two Hundred and Forty Six Thousand Eight Hundred and Thirteen. */
export function inWords(amount: number): string {
  let n = Math.round(amount);
  if (n === 0) return ONES[0];
  const parts: string[] = [];
  for (const [size, name] of [[1e9, "Billion"], [1e6, "Million"], [1e3, "Thousand"]] as const) {
    if (n >= size) parts.push(`${hundreds(Math.floor(n / size))} ${name}`);
    n %= size;
  }
  if (n) parts.push((parts.length && n < 100 ? "and " : "") + hundreds(n));
  return parts.join(" ");
}
