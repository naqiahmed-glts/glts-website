import type { Data } from "../src/lib/crm/assistant-tools";
import type { Account, Client, Doc, Invoice, Product, Transaction } from "../src/lib/crm/data";

// Invented records. PRIVATE marks what must never reach the AI.
export const TODAY = "2026-12-20";
const client = (id: string, name: string): Client => ({ id, name, contact_person: "PRIVATE person", phone: "PRIVATE 0300", email: "PRIVATE@x.test", address: "PRIVATE road", ntn: "PRIVATE ntn", strn: null, notes: "PRIVATE note", payment_days: 60, goods_income_wht: 5.5, services_income_wht: 15, goods_sales_wht: 0, services_sales_wht: 20, active: true });
export const clients = [client("c1", "Alpha Foods (Pvt) Ltd"), client("c2", "Beta Textile Mills"), client("c3", "Beta Chemicals")];
const invoice = (id: string, number: string, c: Client, issued_on: string, due_on: string | null, total: number, paid: number, status = "open"): Invoice => ({
  id, number, kind: "invoice", seq: 1, tax_type: "none", status, client_id: c.id, client_name: c.name, buyer: { name: c.name, address: "PRIVATE road", phone: "PRIVATE 0300", ntn: "PRIVATE ntn", strn: null }, quotation_id: null, issued_on, submitted_on: null, due_on, valid_until: null, reference: null, location: null, terms: null, notes: "PRIVATE note",
  items: [{ quantity: 2, unit: "Nos", description: "Chiller service", price: total / 2 }], tax_rate: 0, income_wht_rate: 0, sales_wht_rate: 0, subtotal: total, tax: 0, total, income_wht: 0, sales_wht: 0, adjustment: 0, receivable: total, paid, balance: status === "cancelled" ? 0 : total - paid, last_paid_on: paid ? "2026-12-01" : null,
});
export const invoices = [
  invoice("i1", "C-1", clients[0], "2026-09-01", "2026-11-01", 100_000, 40_000), invoice("i2", "C-2", clients[1], "2026-11-10", "2027-01-10", 250_000, 0),
  invoice("i3", "C-3", clients[1], "2026-10-05", "2026-12-04", 30_000, 0), invoice("i4", "C-4", clients[2], "2026-08-01", "2026-10-01", 75_000, 75_000), invoice("i5", "C-5", clients[2], "2026-12-01", null, 999_999, 0, "cancelled"),
];
const quotation: Doc = { ...invoices[0], id: "q1", number: "1050-000-2026", kind: "quotation", status: "sent", valid_until: "2027-01-01" };
let n = 0;
const entry = (happened_on: string, direction: "in" | "out" | "transfer", amount: number, category: string, description: string, more: Partial<Transaction> = {}): Transaction => ({ id: `t${n++}`, happened_on, kind: "general", direction, account_id: "a1", to_account_id: null, amount, description, category, client_id: null, document_id: null, employee_id: null, payroll_id: null, ...more });
export const transactions = [
  entry("2026-11-03", "out", 4_000, "Petrol", "Site visit van"), entry("2026-12-02", "out", 6_500, "Petrol", "Van"), entry("2026-12-05", "out", 20_000, "Office rent", "December rent"),
  entry("2026-12-01", "in", 40_000, "Invoice payment", "C-1", { kind: "invoice_payment", client_id: "c1", document_id: "i1" }),
  entry("2026-12-06", "transfer", 5_000, "Transfer", "To cash", { kind: "transfer", to_account_id: "a2" }),
  entry("2026-12-07", "out", 80_001, "Salary", "PRIVATE worker", { kind: "salary", employee_id: "e1", payroll_id: "p1" }), entry("2026-12-07", "out", 80_002, "Staff loan", "PRIVATE worker", { kind: "loan_given", employee_id: "e1" }), entry("2026-12-08", "in", 80_003, "Staff loan", "PRIVATE worker", { kind: "loan_repaid", employee_id: "e1" }),
  entry("2026-12-09", "out", 80_004, "Other", "Salary paid to PRIVATE worker"), entry("2026-12-09", "out", 80_005, "Wages", "PRIVATE worker"),
];
const accounts: Account[] = [{ id: "a1", name: "Test Bank", type: "bank", active: true, opening_balance: 0, balance: 150_000.5 }, { id: "a2", name: "Test Cash", type: "cash", active: true, opening_balance: 0, balance: 5_000 }];
const product = (id: string, name: string, on_hand: number, reorder_at: number): Product => ({ id, slug: id, name, brand: "Testco", part_number: `T-${id}`, category: null, description: null, unit: "Nos", price: 900, reorder_at, shelf: null, notes: "PRIVATE note", on_website: false, active: true, photo: null, photo_width: null, photo_height: null, on_hand, average_cost: 500 });

export const data: Data = {
  listAccounts: async () => accounts, listClients: async () => clients, listInvoices: async () => invoices.map((i) => ({ ...i })), listQuotations: async () => [quotation],
  listTransactions: async (f) => transactions.filter((t) => (!f.from || t.happened_on >= f.from) && (!f.before || t.happened_on < f.before)),
  listProducts: async () => [product("100", "Fan motor", 1, 2), product("200", "Copper pipe", 30, 5)],
};
