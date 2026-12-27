// End-to-end check of the CRM in a real browser, against a real but temporary database.
// Needs `npm run build` first, PostgreSQL 15+ (initdb and postgres on PATH), Chrome, and PostgREST,
// the server that Supabase puts in front of the database: https://github.com/PostgREST/postgrest/releases
//   POSTGREST=/path/to/postgrest npm run test:crm
// The database lives in a temporary folder and is deleted afterwards. Your Supabase project is never contacted.
import { execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer, request } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const [PG, REST, PROXY, AI, PORT] = [54391, 54392, 54393, 54394, 4391];
const BASE = `http://localhost:${PORT}`;
const chrome = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
const shots = process.env.SCREENSHOTS;
if (shots) mkdirSync(shots, { recursive: true });
const problems = [];
let checks = 0;
const check = (ok, message) => { checks++; if (!ok) problems.push(message); };

// ---------- database, API, site ----------
const dir = mkdtempSync(join(tmpdir(), "glts-crm-"));
const running = [];
const run = (cmd, args, env = {}) => { const p = spawn(cmd, args, { env: { ...process.env, ...env }, stdio: ["ignore", "ignore", "pipe"], ...(cmd === process.execPath && { cwd: `${dir}/site` }) }); let log = ""; p.stderr.on("data", (d) => { log += d; }); p.log = () => log; running.push(p); return p; };
process.on("exit", () => { for (const p of running.reverse()) p.kill("SIGINT"); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
const until = async (what, test) => { for (let i = 0; i < 80; i++) { try { if (await test()) return; } catch { /* not yet */ } await new Promise((r) => setTimeout(r, 150)); } throw new Error(`${what} did not start`); };
const sql = (...args) => execFileSync("psql", ["-h", "127.0.0.1", "-p", String(PG), "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt", ...args], { encoding: "utf8" }).trim();

execFileSync("initdb", ["-D", `${dir}/data`, "-U", "postgres", "-A", "trust", "-E", "UTF8", "--locale=C"], { stdio: "ignore" });
run("postgres", ["-D", `${dir}/data`, "-p", String(PG), "-k", "", "-c", "listen_addresses=127.0.0.1", "-c", "fsync=off"]);
await until("Postgres", () => sql("-c", "select 1") === "1");
// The roles and default rights of a new Supabase project.
sql("-c", "create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role; alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant all on functions to anon, authenticated, service_role;");
sql("-f", "supabase/enquiries.sql");
sql("-1", "-f", "supabase/crm.sql");
sql("-c", "create schema storage; create table storage.buckets (id text primary key, name text not null, public boolean, file_size_limit bigint, allowed_mime_types text[])");
run(process.env.POSTGREST || "postgrest", [], { PGRST_DB_URI: `postgres://postgres@127.0.0.1:${PG}/postgres`, PGRST_DB_ANON_ROLE: "service_role", PGRST_DB_SCHEMAS: "public", PGRST_DB_MAX_ROWS: "1000", PGRST_SERVER_HOST: "127.0.0.1", PGRST_SERVER_PORT: String(REST) });
await until("PostgREST", async () => (await fetch(`http://127.0.0.1:${REST}/clients`)).ok);
const photos = new Map();
const proxy = createServer(async (req, res) => {
  if (req.headers.apikey !== "test-secret") return res.writeHead(401).end();
  if (req.url.startsWith("/storage/v1/object")) {
    const parts = [];
    for await (const chunk of req) parts.push(chunk);
    const body = Buffer.concat(parts);
    const name = req.url.split("/").at(-1);
    const json = (o) => { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify(o)); };
    if (req.method === "POST") { photos.set(name, body); return json({ Id: "1", Key: name }); }
    if (req.method === "DELETE") { for (const p of JSON.parse(body).prefixes) photos.delete(p); return json([]); }
    if (!photos.has(name)) return res.writeHead(404).end("{}");
    res.writeHead(200, { "content-type": "image/jpeg" });
    return res.end(photos.get(name));
  }
  const headers = { ...req.headers };
  delete headers.authorization;
  req.pipe(request({ host: "127.0.0.1", port: REST, path: req.url.replace("/rest/v1", ""), method: req.method, headers }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); }));
}).listen(PROXY, "127.0.0.1");
// Stands in for the AI service: asks for every lookup at once, then answers. Keeps what it was sent.
const aiSent = [];
let aiStatus = 200;
const ai = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  aiSent.push(body);
  const looked = JSON.parse(body).messages.at(-1).role === "tool";
  const lookup = (name, args) => ({ id: name, type: "function", function: { name, arguments: JSON.stringify(args) } });
  const message = looked ? { content: "**Test Foods** owes money.\n\n| Client | Balance |\n|---|---|\n| Test Foods | Rs 1,234 |\n\n- <img src=x onerror=alert(1)>" } : { content: null, tool_calls: [lookup("invoices", { status: "all" }), lookup("money_in_and_out", {}), lookup("clients", {}), lookup("stock", {})] };
  res.writeHead(aiStatus, { "content-type": "application/json", ...(aiStatus === 429 && { "retry-after": "600" }) });
  res.end(JSON.stringify(aiStatus === 200 ? { choices: [{ finish_reason: "stop", message }] } : { error: { code: "rate_limit_exceeded" } }));
}).listen(AI, "127.0.0.1");
// A copy of the build, because the site stores refreshed pages in it. Without .env.local, so your real project is out of reach.
mkdirSync(`${dir}/site`);
cpSync(".next", `${dir}/site/.next`, { recursive: true, filter: (p) => !/^\.next\/(cache|dev)$/.test(p) });
for (const f of ["node_modules", "public", "package.json", "next.config.ts"]) symlinkSync(resolve(f), `${dir}/site/${f}`);
const site = run(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { SUPABASE_URL: `http://127.0.0.1:${PROXY}`, SUPABASE_SECRET_KEY: "test-secret", ADMIN_USERNAME: "tester", ADMIN_PASSWORD: "correct horse battery", SMTP_HOST: "", GROQ_API_KEY: "test-key", ASSISTANT_API_URL: `http://127.0.0.1:${AI}/` });
await until("The site", async () => (await fetch(`${BASE}/robots.txt`)).ok);

for (const role of ["anon", "authenticated"]) for (const t of ["clients", "accounts", "employees", "documents", "payroll", "transactions", "invoices", "payroll_status", "employee_status"]) check(sql("-c", `select has_table_privilege('${role}', 'public.${t}', 'select,insert,update,delete')`) === "f", `${role} can use ${t}`);
check(sql("-c", "select has_function_privilege('anon', 'public.account_balances(date)', 'execute')") === "f", "anon can read balances");

// ---------- browser ----------
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 20_000 });
const page = await browser.newPage();
page.setDefaultTimeout(10_000);
await page.setViewport({ width: 1440, height: 900 });
page.on("pageerror", (e) => problems.push(`${page.url()} script error: ${e.message}`));
page.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) problems.push(`${page.url()} console: ${m.text()}`); });
page.on("dialog", (d) => d.accept());
process.on("uncaughtException", async (e) => {
  console.log(`Stopped after ${checks} checks at ${page.url()}\n${e.stack.split("\n").filter((l) => !/node_modules|node:/.test(l)).join("\n")}\nPage: ${await text().catch(() => "")}\nServer: ${site.log()}\n${problems.join("\n")}`);
  await browser.close();
  process.exit(1);
});
// Not "networkidle": on repeat visits Chrome may never report Next.js's finished prefetches as finished.
const open = async (path) => { const r = await page.goto(BASE + path, { waitUntil: "load" }); await new Promise((done) => setTimeout(done, 500)); return r; };
const text = () => page.$eval("main", (e) => e.innerText.replace(/\s+/g, " "));
const has = async (s, where) => check((await text()).includes(s), `${where}: "${s}" is missing`);
/** Finds the form by its button, fills it by field name, submits it and waits for the answer. */
async function submit(button, values = {}, { moves = false } = {}) {
  const form = await page.evaluateHandle((b) => [...document.querySelectorAll("main form")].find((f) => [...f.querySelectorAll("button")].some((x) => x.textContent === b)), button);
  if (!form.asElement()) throw new Error(`No form "${button}" on ${page.url()}`);
  await form.evaluate((f) => { for (let d = f.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; });
  for (const [name, value] of Object.entries(values)) {
    const field = await form.waitForSelector(`[name="${name}"]`);
    await field.evaluate((e, v) => {
      if (e.tagName === "SELECT") v = [...e.options].find((o) => o.value === v || o.textContent === v)?.value ?? `missing option ${v}`;
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, v);
      e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
    }, String(value));
  }
  const from = await page.evaluate(() => [location.href, document.querySelector("h1").textContent]);
  await form.evaluate((f, b) => { f.querySelector('[role="status"]').textContent = ""; [...f.querySelectorAll("button")].find((x) => x.textContent === b).click(); }, button);
  if (moves) { await page.waitForFunction(([url, title]) => location.href !== url && document.querySelector("h1").textContent !== title, {}, from); return ""; }
  return page.waitForFunction((f) => (f.isConnected ? f.querySelector('[role="status"]').textContent : "gone"), {}, form).then((h) => h.jsonValue());
}
const says = async (expected, ...args) => { const got = await submit(...args); check(got.includes(expected), `"${args[0]}" answered "${got}", expected "${expected}"`); };
const item = (i, values) => page.evaluate((n, v) => {
  const inputs = document.querySelectorAll("fieldset li")[n].querySelectorAll("textarea, input");
  v.forEach((x, k) => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(inputs[k]), "value").set.call(inputs[k], x); inputs[k].dispatchEvent(new Event("input", { bubbles: true })); });
}, i, values);
const balance = (name) => Number(sql("-c", `select balance from public.account_balances() where name = '${name.replace("'", "''")}'`));
const value = (name) => page.$eval(`main [name="${name}"]`, (e) => e.value);

await open("/admin");
await page.type("#username", "tester");
await page.type("#password", "correct horse battery");
await page.click("main form button");
await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Overview");
await has("Rs 0", "empty overview");

// Accounts
await open("/admin/accounts");
for (const a of ["Company Meezan Bank", "Company Al Habib Bank", "Sami's Meezan Bank", "Cash In Hand"]) await has(a, "accounts");
await says("Account added.", "Add account", { name: "Test Wallet", opening_balance: "1,000" });
await says("already an account", "Add account", { name: "Test Wallet" });
await has("Rs 1,000", "accounts");

// Client
await open("/admin/clients/new");
await submit("Add client", { name: "Test Foods (Pvt) Ltd", address: "Plot 1\nKarachi", ntn: "1234567-8" }, { moves: true });
const client = page.url().split("/").at(-1);
await open("/admin/clients/new");
await says("already a client", "Add client", { name: "Test Foods (Pvt) Ltd" });

// Quotation, then the invoice made from it
await open(`/admin/quotations/new?client=${client}`);
await item(0, ["Copper pipe\n1/2 inch", "2", "Rft", "50,000"]);
await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Add item").click());
await item(1, ["Fan motor", "1", "Nos", "63,457"]);
await submit("Create quotation", { number: "1046-000-2026", issued_on: "2026-11-02", terms: "Payment in 60 days" }, { moves: true });
const quotation = page.url().split("/").at(-1);
await has("192,879", "quotation");
await has("One Hundred and Ninety Two Thousand", "quotation in words");
await says("Status saved.", "Save status", { status: "Sent" });
await open("/admin/quotations/new");
check(/^1047-/.test(await value("number")), `next quotation number is ${await value("number")}`);
await open(`/admin/invoices/new?quotation=${quotation}`);
check((await page.$$("fieldset li")).length === 2, "quotation items were not copied");
await submit("Create invoice", { number: "212-1126", issued_on: "2026-11-05", submitted_on: "2026-11-05", sales_wht_rate: "20" }, { moves: true });
const invoice = page.url().split("/").at(-1);
// 163,457 + 18% = 192,879.26; less 5.5% of the total and 20% of the sales tax
const row = sql("-c", `select subtotal, tax, total, receivable, due_on, (select status from public.documents where id = '${quotation}') from public.documents where id = '${invoice}'`).split("|");
check(row[0] === "163457.00" && Number(row[0]) + Number(row[1]) === Number(row[2]) && row[4] === "2027-01-04" && row[5] === "accepted", `invoice saved as ${row}`);
const due = Number(row[3]);
await open("/admin/invoices/new");
check(/^213-/.test(await value("number")), `next goods invoice is ${await value("number")}`);
await page.select('main [name="client_id"]', client);
check((await value("income_wht_rate")) === "5.5" && (await value("sales_wht_rate")) === "20", "the client's last deductions were not filled in");
await page.select('main [name="tax_type"]', "srb");
await page.waitForFunction(() => document.querySelector('[name="tax_rate"]').value === "15");
await item(0, ["Chiller service", "1", "Job", "10000"]);
await submit("Create invoice", { client_id: "Test Foods (Pvt) Ltd", number: "S-143", issued_on: "2026-11-06" }, { moves: true });
await has("Not submitted", "service invoice");
await says("saved", "Mark as submitted", { submitted_on: "2026-09-01" });
await has("31 Oct 2026", "due date of the service invoice");
await open("/admin/invoices/new");
await item(0, ["Again", "1", "Nos", "5"]);
await says("already used", "Create invoice", { client_id: "Test Foods (Pvt) Ltd", number: "212-1126" });
await page.select('main [name="tax_type"]', "none");
await submit("Create invoice", { client_id: "Test Foods (Pvt) Ltd", number: "C-1" }, { moves: true });
check(sql("-c", "select total, tax, receivable from public.documents where number = 'C-1'") === "5.00|0.00|5.00", "cash invoice has tax");
await submit("Cancel invoice");
await page.waitForFunction(() => document.querySelector("main").innerText.includes("CANCELLED"));

// Payments: part, too much, rest, removal, write-off
await open(`/admin/invoices/${invoice}`);
await says("Payment recorded.", "Record payment", { amount: "100,000", account_id: "Company Meezan Bank", happened_on: "2026-12-01" });
check(Number(await value("amount")) === Number((due - 100000).toFixed(2)), `remaining amount offered is ${await value("amount")}`);
await says("more than the remaining balance", "Record payment", { amount: String(due), account_id: "Company Meezan Bank" });
check(balance("Company Meezan Bank") === 100000, "a refused payment changed the account");
await open(`/admin/invoices/${invoice}/edit`);
await item(0, ["Copper pipe", "1", "Rft", "1"]);
await item(1, ["Fan motor", "1", "Nos", "1"]);
await says("less than what the client has already paid", "Save invoice");
await open(`/admin/invoices/${invoice}`);
await submit("Record payment", { amount: String(Number((due - 100010).toFixed(2))), account_id: "Cash In Hand", happened_on: "2026-12-02" });
await submit("Write off Rs 10");
await page.waitForFunction(() => /Received/.test(document.querySelector("main").innerText));
await submit("Remove this payment");
await page.waitForFunction(() => /part|Partially/i.test(document.querySelector("main p").innerText));
check(balance("Company Meezan Bank") === 0, "a removed payment still counts");
await submit("Record payment", { amount: "100000", account_id: "Company Meezan Bank", happened_on: "2026-12-01" });
check(sql("-c", `select balance from public.invoices where id = '${invoice}'`) === "0.00", "invoice is not settled");

// Cash book: expense, transfer, form state after a transfer, edit
await open("/admin/cash-flow?month=2026-12");
await says("Entry added.", "Add entry", { amount: "2,500.50", happened_on: "2026-12-03", account_id: "Cash In Hand", category: "Fuel", description: "Petrol" });
await says("two different", "Add entry", { direction: "transfer", amount: "500", happened_on: "2026-12-04", account_id: "Cash In Hand", to_account_id: "Cash In Hand" });
await says("Entry added.", "Add entry", { direction: "transfer", amount: "40000", happened_on: "2026-12-04", account_id: "Company Meezan Bank", to_account_id: "Cash In Hand" });
check((await value("direction")) === "out" && !(await page.$('[name="to_account_id"]')), "the entry form is mixed up after a transfer");
const cash = Number((due - 100010 - 2500.5 + 40000).toFixed(2));
check(balance("Company Meezan Bank") === 60000 && balance("Cash In Hand") === cash, `balances after the transfer: ${balance("Company Meezan Bank")}, ${balance("Cash In Hand")} instead of ${cash}`);
const closing = await page.$$eval(".data-table tr", (r) => [r.at(-2), r.at(-1)].map((x) => x.querySelectorAll(".num")[2].textContent));
check(closing[0] === closing[1], `running balance ${closing[0]} differs from the closing balance ${closing[1]}`);
await page.evaluate(() => [...document.querySelectorAll("main a")].find((a) => a.textContent.includes("Petrol")).click());
await page.waitForFunction(() => document.querySelector("h1").textContent === "Cash entry");
await submit("Save entry", { amount: "3000" }, { moves: true });
await open("/admin/expenses?month=2026-12");
await has("Fuel (100%)", "expenses");
await has("Rs 3,000 in", "expenses");

// Staff, loan, salary in parts
await open("/admin/staff");
await submit("Add person", { name: "Test Person", salary: "50000", allowance: "5000" }, { moves: true });
await says("Loan recorded.", "Record", { amount: "20000", account_id: "Cash In Hand", happened_on: "2026-12-05" });
await says("more than the loan", "Record", { loan: "repaid", amount: "20001", account_id: "Cash In Hand" });
await open("/admin/salaries?month=2026-12");
await submit("Create salary sheet");
await page.waitForFunction(() => document.querySelector("main").innerText.includes("Test Person"));
await says("more than the Rs 20,000", "Save salary", { loan_deduction: "20001" });
await says("Salary saved.", "Save salary", { loan_deduction: "5000", bonus: "1000" });
await says("recorded", "Record payment", { amount: "30000", account_id: "Cash In Hand", happened_on: "2026-12-06" });
await says("more than the remaining", "Record payment", { amount: "21001", account_id: "Cash In Hand" });
check(sql("-c", "select net, paid, balance from public.payroll_status") === "51000.00|30000.00|21000.00", "salary balance is wrong");
check(sql("-c", "select loan_balance from public.employee_status") === "15000.00", "loan balance is wrong");
await open("/admin/expenses?month=2026-12");
await has("Rs 33,000 in", "expenses without the loan");

// More than 1,000 entries: Supabase cuts lists off there
sql("-c", "insert into public.transactions (happened_on, direction, account_id, amount, description, category) select '2026-10-01'::date + i % 28, 'out', (select id from public.accounts where name = 'Test Wallet'), 1, 'Bulk', 'Bulk' from generate_series(1, 1200) i");
await open("/admin/expenses?month=2026-10");
await has("Rs 1,200 in", "long lists");
await open("/admin/accounts");
await has("Rs -200", "negative balance");

// ---------- stock ----------
await open("/admin/stock");
await has("Stock is not installed yet", "stock before its tables exist");
await open("/admin/invoices/new");
check(!(await text()).includes("From stock"), "invoice form offers stock before it exists");
sql("-1", "-f", "supabase/stock.sql");
sql("-c", "notify pgrst, 'reload schema'");
await until("The stock tables", async () => (await fetch(`http://127.0.0.1:${REST}/product_stock`)).ok);
for (const role of ["anon", "authenticated"]) for (const t of ["products", "stock_moves", "product_stock"]) check(sql("-c", `select has_table_privilege('${role}', 'public.${t}', 'select,insert,update,delete')`) === "f", `${role} can use ${t}`);
const publicText = async (path) => { const r = await fetch(BASE + path); return { status: r.status, html: await r.text() }; };
await open("/admin/stock/new");
await submit("Add item", { name: "Test Sensor", brand: "Acme", part_number: "AB-100", category: "temperature-sensors", description: "Public words.", quantity: "5", unit_cost: "1,000", price: "1777", reorder_at: "2", shelf: "Secret shelf", notes: "Secret note" }, { moves: true });
const sensor = page.url().split("/").at(-1);
await has("5 Nos", "opening stock");
await open("/admin/stock/new");
await says("already in stock", "Add item", { name: "Other", brand: "acme", part_number: "AB 100" });
await open("/admin/stock/new");
await submit("Add item", { name: "Hidden Filter", on_website: "no", quantity: "1" }, { moves: true });
const hidden = page.url().split("/").at(-1);
let listing = await publicText("/products");
check(listing.html.includes("Test Sensor") && listing.html.includes("In stock"), "a new stock item is not on /products");
check(!listing.html.includes("Hidden Filter"), "a hidden stock item is on /products");
const productPath = "/products/acme-ab-100-test-sensor";
let detail = await publicText(productPath);
check(detail.status === 200 && detail.html.includes("In stock; please confirm") && detail.html.includes("Public words."), `product page: ${detail.status}`);
for (const [where, html] of [["/products", listing.html], [productPath, detail.html]]) for (const secret of ["1777", "1,777", "Secret", "average_cost", "on_hand"]) check(!html.includes(secret), `${where} shows "${secret}"`);
check((await publicText("/products/hidden-filter")).status === 404, "a hidden stock item has a public page");
check((await publicText("/products/category/temperature-sensors")).html.includes("Test Sensor"), "stock is missing from its category page");
check((await publicText("/products/category/temperature-sensors/page/9")).status === 404, "empty category pages exist");
check((await publicText("/sitemap.xml")).html.includes(productPath), "stock is missing from the sitemap");

// Invoice: more than there is, then all of it, then fewer, then cancelled
const onHand = () => Number(sql("-c", `select on_hand from public.product_stock where id = '${sensor}'`));
const pick = async (quantity) => { await page.select("fieldset li select", sensor); await page.$$eval("fieldset li input", (e, q) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e[0], q); e[0].dispatchEvent(new Event("input", { bubbles: true })); }, quantity); };
await open("/admin/invoices/new");
await pick("6");
check((await page.$$eval("fieldset li input", (e) => e.at(-1).value)) === "1777", "the selling price was not filled in");
await says("Only 5 Nos of Test Sensor in stock", "Create invoice", { client_id: "Test Foods (Pvt) Ltd", number: "300-1226" });
check(onHand() === 5 && sql("-c", "select count(*) from public.documents where number = '300-1226'") === "0", "a refused invoice was partly saved");
await pick("5");
await submit("Create invoice", { number: "300-1226" }, { moves: true });
const sale = page.url().split("/").at(-1);
check(onHand() === 0, `stock after the invoice is ${onHand()}`);
detail = await publicText(productPath);
check(detail.status === 200 && !detail.html.includes("In stock; please"), "a sold-out item still says it is in stock");
await open(`/admin/invoices/${sale}/edit`);
await pick("4");
await submit("Save invoice", {}, { moves: true });
check(onHand() === 1, `stock after editing the invoice is ${onHand()}`);
await says("saved", "Mark as submitted", { submitted_on: "2026-12-10" });
check(sql("-c", `select count(*) from public.stock_moves where document_id = '${sale}'`) === "2", "changing a date moved stock");
await submit("Cancel invoice");
await page.waitForFunction(() => document.querySelector("main").innerText.includes("CANCELLED"));
check(onHand() === 5, `stock after cancelling is ${onHand()}`);

// By hand
await open(`/admin/stock/${sensor}`);
await says("Stock updated.", "Update stock", { kind: "purchase", quantity: "5", unit_cost: "2000" });
await has("Rs 1,500", "average cost");
await says("Only 10 Nos", "Update stock", { kind: "used", quantity: "11" });
await says("Stock updated.", "Update stock", { kind: "correction", quantity: "2" });
await has("Low: time to reorder", "low stock");
await open("/admin");
await has("Low stock", "overview");

// Photo
await open(`/admin/stock/${sensor}`);
const png = join(dir, "photo.png");
writeFileSync(png, await page.screenshot());
await (await page.$('input[type="file"]')).uploadFile(png);
await page.waitForFunction(() => document.querySelector('main img[alt^="Photo of"]')?.complete);
const photo = sql("-c", `select photo, photo_width, photo_height from public.products where id = '${sensor}'`).split("|");
check(photos.size === 1 && photo[1] === "1440" && photo[2] === "900", `photo saved as ${photo}`);
const picture = await fetch(`${BASE}/product-photos/${photo[0]}`);
check(picture.status === 200 && picture.headers.get("content-type") === "image/jpeg", `photo address: ${picture.status}`);
check((await fetch(`${BASE}/_next/image?url=${encodeURIComponent(`/product-photos/${photo[0]}`)}&w=640&q=75`)).status === 200, "photo cannot be resized");
check((await fetch(`${BASE}/product-photos/..%2Fsecret`)).status === 404, "photo address accepts other names");
check((await publicText(productPath)).html.includes(photo[0]), "photo is missing from the public page");

// Enquiry about a stock item, then taking it off the website
await open(`/request-quote?type=parts&product=${sensor}`);
check((await page.$eval("#partNumber", (e) => e.value)) === "AB-100", "stock item was not filled in on the quote form");
await open(`/admin/stock/${sensor}`);
await says("Item saved.", "Save item", { on_website: "no" });
check((await publicText(productPath)).status === 404 && !(await publicText("/products")).html.includes("Test Sensor"), "an item taken off the website is still there");
await says("Item saved.", "Save item", { on_website: "yes" });
await open(`/admin/stock/${hidden}`);

// Assistant
sql("-c", "update public.clients set phone = 'PRIVATE-PHONE', notes = 'PRIVATE-NOTE'");
await open("/admin/assistant");
await page.evaluate(() => [...document.querySelectorAll("main button")].find((b) => b.textContent === "Who owes us the most money?").click());
await page.waitForFunction(() => /Check it here/.test(document.querySelector("main").innerText));
await has("Test Foods owes money.", "assistant");
await has("Salaries and staff loans are not included", "assistant");
await has("<img src=x", "assistant shows HTML as text");
check((await page.$$eval("main ol table td.num, main ol a", (e) => e.map((x) => x.textContent))).join() === "Rs 1,234,Invoices,Cash flow,Clients,Stock", "assistant table or links");
const shared = aiSent.join("\n");
const lookups = JSON.parse(aiSent.at(-1)).messages.filter((m) => m.role === "tool").map((m) => m.content).join("\n");
check(lookups.includes("Test Foods") && lookups.includes("Petrol"), "assistant did not read the records");
const staffNames = sql("-c", "select name from public.employees").split("\n");
for (const secret of ["PRIVATE", "1234567-8", "test-secret", ...staffNames]) check(!shared.includes(secret), "private details were sent to the AI service");
await page.type("#question", "And <b>overdue</b>?");
aiStatus = 429;
await page.keyboard.press("Enter");
await page.waitForFunction(() => /free limit is reached. Try again in about 10 minutes/.test(document.querySelector("main").innerText));
check((await value("question").catch(() => page.$eval("#question", (e) => e.value))) === "And <b>overdue</b>?", "a failed question is lost");
aiStatus = 200;
await page.keyboard.press("Enter");
await page.waitForFunction(() => document.querySelectorAll("main ol > li").length === 4);
await page.addScriptTag({ path: createRequire(import.meta.url).resolve("axe-core/axe.min.js") });
for (const width of [320, 1440]) {
  await page.setViewport({ width, height: 900 });
  check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `assistant answer overflows @${width}`);
  const found = await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id} (${v.nodes[0].target})`));
  check(found.length === 0, `assistant answer @${width}: ${found.join("; ")}`);
  if (shots) await page.screenshot({ path: `${shots}/${width}_assistant_answer.png`, fullPage: true });
}
const strangers = aiSent.length;
const signedOut = await fetch(`${BASE}/admin/assistant`, { redirect: "manual" });
check(signedOut.status === 307 && aiSent.length === strangers, `assistant without login: ${signedOut.status}`);

// ---------- every page: layout and accessibility ----------
const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const entry = sql("-c", "select id from public.transactions where kind = 'general' and description = 'Petrol'");
const person = sql("-c", "select id from public.employees");
const paths = ["", "/assistant", "/clients", "/clients/new", `/clients/${client}`, "/quotations", "/quotations/new", `/quotations/${quotation}`, `/quotations/${quotation}/edit`, "/invoices?show=all", "/invoices/new", `/invoices/${invoice}`, `/invoices/${invoice}/edit`, `/print/${invoice}`, `/print/${invoice}?letterhead=1`, "/cash-flow?month=2026-12", `/cash-flow/${entry}`, "/expenses?month=2026-12", "/salaries?month=2026-12", "/staff", `/staff/${person}`, "/accounts", "/requests", "/stock", "/stock/new", `/stock/${sensor}`, "PUBLIC/products", `PUBLIC${productPath}`];
for (const width of [320, 1440]) {
  await page.setViewport({ width, height: 900 });
  for (const path of paths) {
    await page.goto(path.startsWith("PUBLIC") ? BASE + path.slice(6) : `${BASE}/admin${path}`, { waitUntil: "load" });
    if (path.startsWith("/salaries")) await page.$$eval("details", (d) => d.forEach((x) => { x.open = true; }));
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(wide <= 0, `/admin${path} @${width}: ${wide}px horizontal overflow`);
    await page.addScriptTag({ path: axe });
    const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => `${v.id} (${v.nodes[0].target})`));
    check(found.length === 0, `/admin${path} @${width}: ${found.join("; ")}`);
    if (shots) await page.screenshot({ path: `${shots}/${width}_admin${path.replace(/[0-9a-f-]{36}/, "id").replace(/[^a-z0-9]+/gi, "_")}.png`, fullPage: true });
  }
}
for (const path of ["/clients/nope", `/invoices/${quotation}`, `/quotations/${invoice}`, `/print/${client}`]) check(/not found|could not be found|404/i.test(await page.goto(`${BASE}/admin${path}`).then((r) => r.text())), `/admin${path} should not exist`);
await open(`/admin/print/${invoice}`);
const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, ...(shots && { path: `${shots}/invoice.pdf` }) });
check((Buffer.from(pdf).toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length === 1, "a short invoice does not fit on one page");

await browser.close();
proxy.close();
ai.close();
if (/CRM (read|save) failed/.test(site.log())) problems.push(`server log: ${site.log().match(/CRM (read|save) failed.*/)[0]}`);
console.log(problems.length ? `${problems.length} problem(s) in ${checks} checks:\n- ${problems.join("\n- ")}` : `All ${checks} CRM checks passed.`);
process.exit(problems.length ? 1 : 0);
