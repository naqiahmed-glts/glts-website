import { afterEach, describe, expect, it, vi } from "vitest";
import { isPrivate, runTool, tools } from "../src/lib/crm/assistant-tools";
import { answer } from "../src/lib/crm/assistant";
import { data, TODAY } from "./assistant-data";

vi.mock("server-only", () => ({}));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const look = async (name: string, args: object = {}): Promise<any> => (await runTool(name, JSON.stringify(args), data, TODAY)).data;

describe("lookups", () => {
  it("adds up what clients owe", async () => {
    const r = await look("invoices", { status: "unpaid" });
    expect(r).toMatchObject({ count: 3, balance_still_to_receive: "Rs 340,000", overdue_part_of_balance: "Rs 90,000" });
    expect(r.balance_by_client[0]).toEqual({ client: "Beta Textile Mills", invoices: 2, balance: "Rs 280,000" });
    expect(r.invoices[0]).toMatchObject({ number: "C-1", state: "overdue", days_overdue: 49 });
  });
  it("leaves cancelled invoices out unless asked", async () => {
    expect((await look("invoices")).count).toBe(4);
    expect((await look("invoices", { status: "cancelled" })).invoices[0].number).toBe("C-5");
    expect(await look("invoices", { number: "C-5" })).toMatchObject({ count: 1, invoiced_with_tax: "Rs 0" });
  });
  it("finds one invoice with its items", async () => expect((await look("invoices", { number: "c-1" })).details.items).toHaveLength(1));
  it("finds clients by part of a name", async () => {
    expect(await look("invoices", { client: "alpha foods" })).toMatchObject({ count: 1, clients_matched: ["Alpha Foods (Pvt) Ltd"] });
    expect((await look("invoices", { client: "beta" })).clients_matched).toHaveLength(2);
    expect((await look("invoices", { client: "Alfa" })).error).toContain("No client matches");
    expect((await look("invoices", { client: "Bета" })).error).toContain("No client matches");
  });
  it("adds up spending without salaries, loans and transfers", async () => {
    const r = await look("money_in_and_out", { direction: "out", from: "2026-12-01", to: "2026-12-31" });
    expect(r.money_out).toMatchObject({ total: "Rs 26,500", entries: 2 });
    expect(r.left_out).toContain("Salaries");
    expect((await look("money_in_and_out", { search: "petrol" })).money_out).toMatchObject({ total: "Rs 10,500", by_month: [{ month: "2026-12", amount: "Rs 6,500" }, { month: "2026-11", amount: "Rs 4,000" }] });
    expect((await look("money_in_and_out", { client: "alpha" })).money_in.total).toBe("Rs 40,000");
  });
  it("counts the last day of a period", async () => expect((await look("money_in_and_out", { from: "2026-12-05", to: "2026-12-05" })).money_out.total).toBe("Rs 20,000"));
  it("reads accounts, stock and quotations", async () => {
    expect((await look("account_balances")).total).toBe("Rs 155,000.5");
    expect((await look("stock", { low_only: true })).items.map((i: { name: string }) => i.name)).toEqual(["Fan motor"]);
    expect((await look("stock", { search: "T200" })).count).toBe(1);
    expect((await look("quotations", { status: "sent" })).count).toBe(1);
  });
  it("answers mistakes with text", async () => {
    expect((await look("invoices", { from: "2026-02-31" })).error).toContain("YYYY-MM-DD");
    expect((await look("invoices", { status: "late" })).error).toContain("must be one of");
    expect((await look("constructor")).error).toContain("no such lookup");
    expect((await runTool("invoices", "{bad", data, TODAY)).data).toHaveProperty("error");
    expect((await look("invoices", { status: null, client: "", number: null })).count).toBe(4);
  });
  it("never returns private details", async () => {
    for (const name of Object.keys(tools)) for (const args of [{}, { client: "alpha" }, { number: "C-1" }, { status: "all" }, { search: "salary" }, { search: "worker" }]) {
      const text = JSON.stringify(await runTool(name, JSON.stringify(args), data, TODAY));
      expect(text).not.toMatch(/PRIVATE|80,00[1-5]/);
    }
  });
  it("recognises salaries and loans typed by hand", () => {
    const t = (category: string, description: string) => isPrivate({ kind: "general", employee_id: null, payroll_id: null, category, description });
    for (const s of ["December salaries", "Sallary Ali", "Loan return", "daily wages", "Advance to staff"]) expect(t("Other", s), s).toBe(true);
    for (const s of ["Advance from client", "Petrol", "Balloon repair", "Site visit"]) expect(t("Other", s), s).toBe(false);
  });
});

describe("conversation", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });
  const says = (message: object, status = 200, headers = {}) => new Response(JSON.stringify(status === 200 ? { choices: [{ finish_reason: "stop", message }] } : { error: { code: "x", message: "SECRET TEXT" } }), { status, headers });
  const call = (name: string, args: object) => ({ content: null, tool_calls: [{ id: "1", type: "function", function: { name, arguments: JSON.stringify(args) } }] });
  const setup = (...replies: (() => Response)[]) => {
    vi.stubEnv("GROQ_API_KEY", "test-key");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetch = vi.fn(async () => (replies.length > 1 ? replies.shift()! : replies[0])());
    vi.stubGlobal("fetch", fetch);
    return { fetch, log, ask: () => answer([{ role: "user", text: "Who owes us?" }], data, TODAY), sent: (i: number) => JSON.parse((fetch.mock.calls[i] as unknown as [string, { body: string }])[1].body) };
  };
  it("looks records up, then answers with links", async () => {
    const t = setup(() => says(call("invoices", { status: "unpaid" })), () => says({ content: "Rs 340,000" }));
    expect(await t.ask()).toEqual({ ok: true, text: "Rs 340,000", sources: [{ label: "Invoices", href: "/admin/invoices?show=unpaid" }], notes: [] });
    expect(t.sent(1).messages.at(-1)).toMatchObject({ role: "tool", tool_call_id: "1" });
  });
  it("always says when salaries are left out", async () => expect(await setup(() => says(call("money_in_and_out", {})), () => says({ content: "Rs 1" })).ask()).toMatchObject({ notes: [expect.stringContaining("Salaries")] }));
  it("tries an unreadable lookup again", async () => expect(await setup(() => says({}, 400), () => says({ content: "Hello" })).ask()).toMatchObject({ ok: true }));
  it("explains limits and refused keys without logging text", async () => {
    const t = setup(() => says({}, 429, { "retry-after": "3000" }));
    expect((await t.ask()).text).toContain("in about 50 minutes");
    expect(JSON.stringify(t.log.mock.calls)).not.toContain("SECRET");
    expect((await setup(() => says({}, 401)).ask()).text).toContain("GROQ_API_KEY");
  });
  it("stops an endless chain of lookups", async () => {
    const t = setup(() => says(call("account_balances", {})));
    expect((await t.ask()).ok).toBe(false);
    expect(t.fetch).toHaveBeenCalledTimes(6);
  });
  it("needs a key", async () => { vi.stubEnv("GROQ_API_KEY", ""); expect((await answer([{ role: "user", text: "x" }], data, TODAY)).text).toContain("not set up"); });
});
