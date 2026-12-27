import { addDays, isDate, money, quotationStatuses, taxTypes } from "./calc";
import type * as crmData from "./data";
import type { Client, Doc, Invoice, Transaction } from "./data";

// What the assistant can look up. Read only, and every figure is worked out here, never by the AI.
// Salaries, staff, loans, contact details, tax numbers, notes and website requests must stay out of every result.

export type Data = Pick<typeof crmData, "listAccounts" | "listClients" | "listInvoices" | "listQuotations" | "listTransactions" | "listProducts">;
export type Source = { label: string; href: string };
/** The page shows the note itself, because the AI may forget to mention it. */
type Result = { data: object; sources: Source[]; note?: string };
type Args = Record<string, unknown>;

/** A lookup that cannot be done as asked. The message goes back to the AI, so that it can correct itself or ask. */
class Unclear extends Error {}

const ROWS = 15; // Free AI plans allow only a few thousand tokens a minute.
const rs = (n: number) => `Rs ${money(Number(n.toFixed(2)))}`;
const sum = (list: number[]) => rs(list.reduce((a, b) => a + b, 0));
const short = (s: string, max = 80) => { const line = s.replace(/\s+/g, " ").trim(); return line.length > max ? `${line.slice(0, max)}…` : line; };
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const matches = (name: string, search: string) => plain(search).split(" ").every((word) => plain(name).includes(word));

function text(args: Args, name: string) {
  const v = args[name];
  return typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, 100) : "";
}
function day(args: Args, name: string) {
  const v = text(args, name);
  if (v && !isDate(v)) throw new Unclear(`"${name}" must be a real date written as YYYY-MM-DD.`);
  return v;
}
function period(args: Args) {
  const [from, to] = [day(args, "from"), day(args, "to")];
  if (from && to && from > to) throw new Unclear(`"from" is after "to".`);
  return { from, to, label: `${from || "the first record"} to ${to || "the latest record"}`, has: (date: string) => (!from || date >= from) && (!to || date <= to) };
}
function choice(args: Args, name: string, allowed: readonly string[], fallback: string) {
  const v = text(args, name) || fallback;
  if (!allowed.includes(v)) throw new Unclear(`"${name}" must be one of: ${allowed.join(", ")}.`);
  return v;
}

async function pickClients(args: Args, data: Data) {
  const search = text(args, "client");
  if (!plain(search)) return null;
  const clients = await data.listClients();
  const exact = clients.filter((c) => plain(c.name) === plain(search));
  const found = exact.length ? exact : clients.filter((c) => matches(c.name, search));
  if (found.length) return found;
  const near = clients.filter((c) => plain(c.name).split(" ").some((w) => plain(search).split(" ").some((s) => s.length > 2 && w.slice(0, 3) === s.slice(0, 3))));
  throw new Unclear(`No client matches "${search}". ${near.length ? `Similar names: ${near.slice(0, 8).map((c) => c.name).join("; ")}.` : "Ask the user to check the name."}`);
}
const clientInfo = (found: Client[] | null) => (found ? { clients_matched: found.slice(0, 8).map((c) => c.name), ...(found.length > 8 && { more_clients: found.length - 8 }) } : {});
const clientSource = (found: Client[] | null): Source[] => (found?.length === 1 ? [{ label: found[0].name, href: `/admin/clients/${found[0].id}` }] : []);

function groups<T>(list: T[], key: (t: T) => string, amount: (t: T) => number) {
  const map = new Map<string, { sum: number; count: number }>();
  for (const t of list) {
    const g = map.get(key(t)) ?? { sum: 0, count: 0 };
    map.set(key(t), { sum: g.sum + amount(t), count: g.count + 1 });
  }
  return [...map].sort((a, b) => b[1].sum - a[1].sum);
}
/** Says when a list is cut, so that the AI cannot take a part for the whole. */
const cut = (total: number, shown = ROWS) => (total > shown ? { note: `Only ${shown} of ${total} rows are listed. The totals cover all ${total}.` } : {});
const items = (d: Doc) => d.items.slice(0, 20).map((i) => ({ description: short(i.description, 120), quantity: i.quantity, unit: i.unit, unit_price: rs(i.price) }));

/** Salaries and staff loans, including those typed by hand as ordinary entries. */
export const isPrivate = (t: Pick<Transaction, "kind" | "employee_id" | "payroll_id" | "category" | "description">) =>
  ["salary", "loan_given", "loan_repaid"].includes(t.kind) || Boolean(t.employee_id || t.payroll_id) || /\bsall?ar|\bwages?\b|\bpay ?roll|\bloans?\b|\badvance to (staff|employee)/i.test(`${t.category} ${t.description}`);
const HIDDEN = "Salaries and staff loans are not included in these totals, so they can be lower than on the CRM pages.";

const invoiceState = (i: Invoice, today: string) => (i.status === "cancelled" ? "cancelled" : i.balance <= 0 ? "paid" : i.due_on && i.due_on < today ? "overdue" : "unpaid");
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

type Tool = { description: string; properties: Record<string, object>; run: (args: Args, data: Data, today: string) => Promise<Result> };
const string = (description: string) => ({ type: "string", description });
const FROM = string("First day, YYYY-MM-DD");
const TO = string("Last day, YYYY-MM-DD");
const CLIENT = string("Client name or part of it");
const INVOICE_STATES = ["all", "unpaid", "overdue", "paid", "cancelled"];
const QUOTE_STATES = ["all", ...Object.keys(quotationStatuses)];

export const tools: Record<string, Tool> = {
  account_balances: {
    description: "Current balance of every bank and cash account, and the total.",
    properties: {},
    run: async (_, data) => {
      const accounts = await data.listAccounts();
      return {
        data: { total: sum(accounts.map((a) => a.balance)), accounts: accounts.filter((a) => a.active || a.balance).map((a) => ({ name: a.name, type: a.type, balance: rs(a.balance) })) },
        sources: [{ label: "Accounts", href: "/admin/accounts" }],
      };
    },
  },
  invoices: {
    description: "Invoices with totals, amounts received, balances and due dates, also added up by client. Use it for what clients owe, overdue money and sales. 'unpaid' includes overdue ones. One invoice number returns its items.",
    properties: { status: { type: "string", enum: INVOICE_STATES }, client: CLIENT, number: string("Invoice number"), from: FROM, to: TO },
    run: async (args, data, today) => {
      const status = choice(args, "status", INVOICE_STATES, "all");
      const [when, number, found] = [period(args), text(args, "number"), await pickClients(args, data)];
      const ids = found && new Set(found.map((c) => c.id));
      const all = (await data.listInvoices()).filter((i) => (!ids || ids.has(i.client_id)) && (!number || plain(i.number) === plain(number)) && when.has(i.issued_on));
      const list = all.filter((i) => { const s = invoiceState(i, today); return status === "all" ? s !== "cancelled" || Boolean(number) : s === status || (status === "unpaid" && s === "overdue"); });
      // What needs attention first: oldest due date for unpaid, newest invoice otherwise.
      if (status === "unpaid" || status === "overdue") list.sort((a, b) => (a.due_on ?? "9").localeCompare(b.due_on ?? "9"));
      const one = number && list.length === 1 ? list[0] : null;
      const clients = groups(list, (i) => i.client_name, (i) => i.balance);
      const live = list.filter((i) => i.status !== "cancelled");
      return {
        data: {
          status, issued: when.label, ...clientInfo(found), count: list.length,
          invoiced_with_tax: sum(live.map((i) => i.total)), sales_tax_in_it: sum(live.map((i) => i.tax)), received: sum(live.map((i) => i.paid)), balance_still_to_receive: sum(live.map((i) => i.balance)),
          overdue_part_of_balance: sum(live.filter((i) => invoiceState(i, today) === "overdue").map((i) => i.balance)),
          ...(clients.length > 1 && { balance_by_client: clients.slice(0, ROWS).map(([name, g]) => ({ client: name, invoices: g.count, balance: rs(g.sum) })), ...(clients.length > ROWS && { more_clients: clients.length - ROWS }) }),
          invoices: list.slice(0, ROWS).map((i) => {
            const state = invoiceState(i, today);
            return { number: i.number, client: i.client_name, issued: i.issued_on, due: i.due_on ?? "not submitted yet", state, ...(state === "overdue" && { days_overdue: daysBetween(i.due_on!, today) }), total: rs(i.total), balance: rs(i.balance), ...(i.last_paid_on && { last_payment: i.last_paid_on }) };
          }),
          ...cut(list.length),
          ...(one && { details: { type: taxTypes[one.tax_type].label, before_tax: rs(one.subtotal), sales_tax: rs(one.tax), client_deducts_income_tax: rs(one.income_wht), client_deducts_sales_tax: rs(one.sales_wht), receivable: rs(one.receivable), received: rs(one.paid), items: items(one) } }),
        },
        sources: one ? [{ label: `Invoice ${one.number}`, href: `/admin/invoices/${one.id}` }] : [...clientSource(found), { label: "Invoices", href: `/admin/invoices?show=${status === "unpaid" || status === "overdue" ? status : "all"}` }],
      };
    },
  },
  quotations: {
    description: "Quotations with their status and amount. One quotation number returns its items.",
    properties: { status: { type: "string", enum: QUOTE_STATES }, client: CLIENT, number: string("Quotation number"), from: FROM, to: TO },
    run: async (args, data) => {
      const status = choice(args, "status", QUOTE_STATES, "all");
      const [when, number, found] = [period(args), text(args, "number"), await pickClients(args, data)];
      const ids = found && new Set(found.map((c) => c.id));
      const list = (await data.listQuotations()).filter((q) => (!ids || ids.has(q.client_id)) && (!number || plain(q.number) === plain(number)) && (status === "all" || q.status === status) && when.has(q.issued_on));
      const one = number && list.length === 1 ? list[0] : null;
      return {
        data: {
          status, issued: when.label, ...clientInfo(found), count: list.length, total_with_tax: sum(list.map((q) => q.total)),
          by_status: groups(list, (q) => q.status, (q) => q.total).map(([name, g]) => ({ status: name, count: g.count, total: rs(g.sum) })),
          quotations: list.slice(0, ROWS).map((q) => ({ number: q.number, client: q.buyer.name, issued: q.issued_on, ...(q.valid_until && { valid_until: q.valid_until }), status: q.status, total: rs(q.total) })),
          ...cut(list.length),
          ...(one && { items: items(one) }),
        },
        sources: one ? [{ label: `Quotation ${one.number}`, href: `/admin/quotations/${one.id}` }] : [...clientSource(found), { label: "Quotations", href: "/admin/quotations" }],
      };
    },
  },
  money_in_and_out: {
    description: "Money received or spent in a period, with totals by category and by month and the largest entries. Use it for expenses, client payments and cash flow. Transfers between own accounts are left out, and so are salaries and staff loans.",
    properties: { direction: { type: "string", enum: ["both", "in", "out"] }, from: FROM, to: TO, client: CLIENT, search: string("One word to find in the category or description, such as petrol") },
    run: async (args, data) => {
      const direction = choice(args, "direction", ["both", "in", "out"], "both");
      const [when, search, found] = [period(args), text(args, "search"), await pickClients(args, data)];
      const [rows, accounts] = await Promise.all([data.listTransactions({ from: when.from || undefined, before: when.to ? addDays(when.to, 1) : undefined }), data.listAccounts()]);
      const ids = found && new Set(found.map((c) => c.id));
      const account = new Map(accounts.map((a) => [a.id, a.name]));
      const list = rows.filter((t) => t.direction !== "transfer" && !isPrivate(t) && (direction === "both" || t.direction === direction) && (!ids || (t.client_id && ids.has(t.client_id))) && (!plain(search) || matches(`${t.category} ${t.description}`, search)));
      const side = (d: "in" | "out") => {
        const part = list.filter((t) => t.direction === d);
        const [categories, months] = [groups(part, (t) => t.category, (t) => t.amount), groups(part, (t) => t.happened_on.slice(0, 7), (t) => t.amount).sort((a, b) => b[0].localeCompare(a[0]))];
        return {
          total: sum(part.map((t) => t.amount)), entries: part.length,
          by_category: categories.slice(0, 12).map(([name, g]) => ({ category: short(name, 40), amount: rs(g.sum) })), ...(categories.length > 12 && { more_categories: categories.length - 12 }),
          ...(months.length > 1 && { by_month: months.slice(0, 12).map(([month, g]) => ({ month, amount: rs(g.sum) })), ...(months.length > 12 && { older_months_not_listed: months.length - 12 }) }),
        };
      };
      const shown = direction === "both" ? 8 : ROWS;
      const month = (when.to || when.from).slice(0, 7);
      const page = direction === "out" ? { label: "Expenses", path: "/admin/expenses" } : { label: "Cash flow", path: "/admin/cash-flow" };
      return {
        data: {
          period: when.label, ...clientInfo(found), left_out: HIDDEN,
          ...(direction !== "out" && { money_in: side("in") }), ...(direction !== "in" && { money_out: side("out") }),
          largest_entries: [...list].sort((a, b) => b.amount - a.amount).slice(0, shown).map((t) => ({ date: t.happened_on, direction: t.direction, amount: rs(t.amount), category: short(t.category, 40), description: short(t.description), account: account.get(t.account_id) })),
          ...cut(list.length, shown),
        },
        note: HIDDEN,
        sources: [...clientSource(found), { label: page.label, href: `${page.path}${month ? `?month=${month}` : ""}` }],
      };
    },
  },
  stock: {
    description: "Stock items: quantity in hand, reorder level, average cost and selling price.",
    properties: { search: string("Item name, brand or part number"), low_only: { type: "boolean", description: "Only items at or below their reorder level" } },
    run: async (args, data) => {
      const products = await data.listProducts();
      if (!products) throw new Unclear("Stock is not set up in this CRM yet.");
      const search = text(args, "search");
      const low = args.low_only === true || args.low_only === "true";
      const isLow = (p: (typeof products)[number]) => p.reorder_at > 0 && p.on_hand <= p.reorder_at;
      const list = products.filter((p) => p.active && (!plain(search) || matches(`${p.name} ${p.brand ?? ""} ${p.part_number ?? ""}`, search) || plain(p.part_number ?? "").replaceAll(" ", "") === plain(search).replaceAll(" ", "")) && (!low || isLow(p)));
      const costed = list.filter((p) => p.average_cost !== null);
      return {
        data: {
          count: list.length, value_at_average_cost: sum(costed.map((p) => p.on_hand * p.average_cost!)), ...(costed.length < list.length && { items_without_a_cost: list.length - costed.length }),
          items: list.slice(0, ROWS).map((p) => ({ name: short(p.name), ...(p.brand && { brand: p.brand }), ...(p.part_number && { part_number: p.part_number }), in_stock: `${money(p.on_hand)} ${p.unit}`, reorder_at: money(p.reorder_at), low: isLow(p), average_cost: p.average_cost === null ? "unknown" : rs(p.average_cost), selling_price: p.price === null ? "not set" : rs(p.price) })),
          ...cut(list.length),
        },
        sources: list.length === 1 ? [{ label: list[0].name, href: `/admin/stock/${list[0].id}` }] : [{ label: "Stock", href: "/admin/stock" }],
      };
    },
  },
  clients: {
    description: "Client names and their payment days. For what they owe, use invoices instead.",
    properties: { client: CLIENT },
    run: async (args, data) => {
      const found = await pickClients(args, data);
      const list = found ?? (await data.listClients());
      return {
        data: { count: list.length, active: list.filter((c) => c.active).length, clients: list.slice(0, 40).map((c) => ({ name: c.name, payment_days: c.payment_days, ...(!c.active && { active: false }) })), ...cut(list.length, 40) },
        sources: found?.length === 1 ? clientSource(found) : [{ label: "Clients", href: "/admin/clients" }],
      };
    },
  },
};

export const toolList = Object.entries(tools).map(([name, t]) => ({ type: "function", function: { name, description: t.description, parameters: { type: "object", properties: t.properties, required: [] } } }));

/** Runs one lookup for the AI. Mistakes in what it asked for come back as text; database failures are thrown. */
export async function runTool(name: string, json: string, data: Data, today: string): Promise<Result> {
  if (!Object.hasOwn(tools, name)) return { data: { error: "There is no such lookup." }, sources: [] };
  let args: unknown;
  try { args = JSON.parse(json || "{}"); } catch { return { data: { error: "The arguments were not valid JSON." }, sources: [] }; }
  try {
    return await tools[name].run(args && typeof args === "object" && !Array.isArray(args) ? (args as Args) : {}, data, today);
  } catch (error) {
    if (error instanceof Unclear) return { data: { error: error.message }, sources: [] };
    throw error;
  }
}
