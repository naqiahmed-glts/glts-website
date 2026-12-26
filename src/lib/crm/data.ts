import "server-only";
import { requireAdmin } from "@/lib/admin-session";
import { connect } from "@/lib/supabase";
import type { Item, TaxType } from "./calc";

export type Client = {
  id: string; name: string; contact_person: string | null; phone: string | null; email: string | null; address: string | null; ntn: string | null; strn: string | null; notes: string | null;
  payment_days: number; goods_income_wht: number; services_income_wht: number; goods_sales_wht: number; services_sales_wht: number; active: boolean;
};
export type Buyer = Pick<Client, "name" | "address" | "phone" | "ntn" | "strn">;
export type Doc = {
  id: string; kind: "quotation" | "invoice"; number: string; seq: number; tax_type: TaxType; status: string; client_id: string; buyer: Buyer; quotation_id: string | null;
  issued_on: string; submitted_on: string | null; due_on: string | null; valid_until: string | null; reference: string | null; location: string | null; terms: string | null; notes: string | null;
  items: Item[]; tax_rate: number; income_wht_rate: number; sales_wht_rate: number; subtotal: number; tax: number; total: number; income_wht: number; sales_wht: number; adjustment: number; receivable: number;
};
export type Invoice = Doc & { client_name: string; paid: number; balance: number; last_paid_on: string | null };
export type Account = { id: string; name: string; type: "bank" | "cash"; active: boolean; opening_balance: number; balance: number };
export type Transaction = {
  id: string; happened_on: string; kind: "general" | "transfer" | "invoice_payment" | "salary" | "loan_given" | "loan_repaid"; direction: "in" | "out" | "transfer";
  account_id: string; to_account_id: string | null; amount: number; description: string; category: string; client_id: string | null; document_id: string | null; employee_id: string | null; payroll_id: string | null;
};
export type Employee = { id: string; name: string; job_title: string | null; phone: string | null; notes: string | null; salary: number; allowance: number; active: boolean; loan_balance: number };
export type Payroll = {
  id: string; employee_id: string; employee_name: string; month: string; salary: number; allowance: number; bonus: number; loan_deduction: number; other_deduction: number; net: number; paid: number; balance: number; notes: string | null;
};

export type Product = {
  id: string; slug: string; name: string; brand: string | null; part_number: string | null; category: string | null; description: string | null; unit: string; price: number | null;
  reorder_at: number; shelf: string | null; notes: string | null; on_website: boolean; active: boolean; photo: string | null; photo_width: number | null; photo_height: number | null; on_hand: number; average_cost: number | null;
};
export type StockMove = { id: string; happened_on: string; kind: "opening" | "purchase" | "returned" | "invoice" | "used" | "correction"; quantity: number; unit_cost: number | null; document_id: string | null; note: string | null };

/** The only way into CRM data: checks the login every time. */
export async function crm() {
  await requireAdmin();
  const db = connect();
  if (!db) throw new Error("Supabase is not set up");
  return db;
}

type Answer = { data: unknown; error: { code?: string; message: string } | null };
function must<T>({ data, error }: Answer): T {
  if (error) {
    // Codes only: messages can repeat private values.
    console.error(`CRM read failed (${error.code || "no response"})${error.code === "PGRST205" || error.code === "PGRST202" ? ": run supabase/crm.sql in Supabase" : ""}`);
    throw new Error("CRM read failed");
  }
  return data as T;
}
/** Supabase returns at most 1,000 rows at a time, so long lists are read in parts. */
async function all<T>(part: (from: number, to: number) => PromiseLike<Answer>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const next = must<T[]>(await part(rows.length, rows.length + 999));
    rows.push(...next);
    if (next.length < 1000) return rows;
  }
}

export async function listClients() {
  const db = await crm();
  return all<Client>((a, b) => db.from("clients").select("*").order("name").range(a, b));
}
export async function getClient(id: string) {
  return must<Client | null>(await (await crm()).from("clients").select("*").eq("id", id).maybeSingle());
}
export async function listAccounts(before?: string) {
  return must<Account[]>(await (await crm()).rpc("account_balances", before ? { before } : {}));
}
export async function listInvoices(clientId?: string) {
  const db = await crm();
  return all<Invoice>((a, b) => {
    const q = db.from("invoices").select("*").order("issued_on", { ascending: false }).order("created_at", { ascending: false }).order("id").range(a, b);
    return clientId ? q.eq("client_id", clientId) : q;
  });
}
export async function getInvoice(id: string) {
  return must<Invoice | null>(await (await crm()).from("invoices").select("*").eq("id", id).maybeSingle());
}
export async function listQuotations(clientId?: string) {
  const db = await crm();
  return all<Doc>((a, b) => {
    const q = db.from("documents").select("*").eq("kind", "quotation").order("issued_on", { ascending: false }).order("created_at", { ascending: false }).order("id").range(a, b);
    return clientId ? q.eq("client_id", clientId) : q;
  });
}
export async function getDocument(id: string) {
  return must<Doc | null>(await (await crm()).from("documents").select("*").eq("id", id).maybeSingle());
}
export async function invoicesFromQuotation(id: string) {
  return must<{ id: string; number: string }[]>(await (await crm()).from("documents").select("id,number").eq("quotation_id", id).order("created_at"));
}
/** The highest number used so far in each series. */
export async function lastNumbers() {
  const db = await crm();
  const last = async (kind: string, tax?: TaxType) => {
    const q = db.from("documents").select("seq").eq("kind", kind).order("seq", { ascending: false }).limit(1);
    return must<{ seq: number }[]>(await (tax ? q.eq("tax_type", tax) : q))[0]?.seq ?? 0;
  };
  const [quotation, gst, srb, none] = await Promise.all([last("quotation"), last("invoice", "gst"), last("invoice", "srb"), last("invoice", "none")]);
  return { quotation, gst, srb, none };
}

export type TransactionFilter = { from?: string; before?: string; account?: string; document?: string; client?: string; employee?: string; payroll?: string[] };
export async function listTransactions(f: TransactionFilter) {
  const db = await crm();
  return all<Transaction>((a, b) => {
    let q = db.from("transactions").select("*").is("voided_at", null);
    if (f.from) q = q.gte("happened_on", f.from);
    if (f.before) q = q.lt("happened_on", f.before);
    if (f.account) q = q.or(`account_id.eq.${f.account},to_account_id.eq.${f.account}`);
    if (f.document) q = q.eq("document_id", f.document);
    if (f.client) q = q.eq("client_id", f.client);
    if (f.employee) q = q.eq("employee_id", f.employee);
    if (f.payroll) q = q.in("payroll_id", f.payroll);
    return q.order("happened_on").order("created_at").order("id").range(a, b);
  });
}
export async function getTransaction(id: string) {
  return must<Transaction | null>(await (await crm()).from("transactions").select("*").eq("id", id).is("voided_at", null).maybeSingle());
}
export async function listEmployees() {
  const db = await crm();
  return all<Employee>((a, b) => db.from("employee_status").select("*").order("name").range(a, b));
}
export async function getEmployee(id: string) {
  return must<Employee | null>(await (await crm()).from("employee_status").select("*").eq("id", id).maybeSingle());
}
export async function listPayroll(f: { month?: string; employee?: string }) {
  const db = await crm();
  return all<Payroll>((a, b) => {
    let q = db.from("payroll_status").select("*");
    if (f.month) q = q.eq("month", `${f.month}-01`);
    if (f.employee) q = q.eq("employee_id", f.employee);
    return q.order("month", { ascending: false }).order("employee_name").range(a, b);
  });
}

/** Null until supabase/stock.sql has been run, so that the rest of the CRM works without it. */
export async function listProducts(): Promise<Product[] | null> {
  const db = await crm();
  if ((await db.from("product_stock").select("id").limit(1)).error?.code === "PGRST205") return null;
  return all<Product>((a, b) => db.from("product_stock").select("*").order("name").order("id").range(a, b));
}
export async function getProduct(id: string) {
  return must<Product | null>(await (await crm()).from("product_stock").select("*").eq("id", id).maybeSingle());
}
export async function listStockMoves(product: string) {
  const db = await crm();
  return all<StockMove>((a, b) => db.from("stock_moves").select("*").eq("product_id", product).is("voided_at", null).order("happened_on", { ascending: false }).order("created_at", { ascending: false }).order("id").range(a, b));
}
export const isLow = (p: Product) => p.active && p.reorder_at > 0 && p.on_hand <= p.reorder_at;
