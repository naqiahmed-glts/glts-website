// End-to-end check of the production build. Run `npm run build` first, then `npm run test:site`.
// Starts the built site and a throwaway local mail server; nothing is sent to real mailboxes.
// Add `-- http` or `-- browser` to run one half; the halves use different ports and can run together.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { createServer as createHttpServer, get as httpGet } from "node:http";
import { createServer } from "node:net";
import { createRequire } from "node:module";

const only = process.argv[2];
const offset = only === "browser" ? 50 : 0;
const PORT = 4310 + offset;
const DOWN_PORT = 4311 + offset; // copy with broken mail and no database
const SAVED_PORT = 4312 + offset; // copy with broken mail and a working database
const SMTP_PORT = 4325 + offset;
const BASE = `http://localhost:${PORT}`;
const LIVE = "https://glts.com.pk";
const shots = process.env.SCREENSHOTS;
const problems = [];
let checks = 0;
const check = (ok, message) => { checks++; if (!ok) problems.push(message); };

// ---------- throwaway SMTP server ----------
const mails = [];
const smtp = createServer((socket) => {
  let data = null;
  let buffer = "";
  const rcpt = [];
  socket.write("220 test\r\n");
  socket.on("error", () => {});
  socket.on("data", (chunk) => {
    buffer += chunk;
    for (let i; (i = buffer.indexOf("\r\n")) >= 0; ) {
      const line = buffer.slice(0, i);
      buffer = buffer.slice(i + 2);
      if (data) {
        if (line === ".") { mails.push({ rcpt: [...rcpt], text: data.join("\n") }); data = null; socket.write("250 queued\r\n"); } else data.push(line);
      } else if (/^DATA/i.test(line)) { data = []; socket.write("354 go\r\n"); }
      else if (/^QUIT/i.test(line)) socket.end("221 bye\r\n");
      else { if (/^RCPT/i.test(line)) rcpt.push(line.match(/<(.+)>/)[1]); socket.write("250 ok\r\n"); }
    }
  });
});
await new Promise((r) => smtp.listen(SMTP_PORT, "127.0.0.1", r));

// ---------- throwaway Supabase ----------
const rows = [];
let clash = false; // answer the next insert as a duplicate reference
const database = createHttpServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  const answer = (status, json) => { res.writeHead(status, { "content-type": "application/json" }); res.end(json && JSON.stringify(json)); };
  const url = new URL(req.url, "http://localhost");
  // The CRM has its own check (scripts/check-crm.mjs); here its tables are empty.
  if (url.pathname !== "/rest/v1/enquiries" && req.headers.apikey === "test-secret") return answer(200, []);
  if (url.pathname !== "/rest/v1/enquiries" || req.headers.apikey !== "test-secret") return answer(401, { code: "401", message: "bad request" });
  if (req.method === "POST") {
    if (clash) { clash = false; return answer(409, { code: "23505", message: "duplicate" }); }
    rows.push({ email_sent: false, ...JSON.parse(body) });
    return answer(201);
  }
  if (req.method === "GET") {
    res.setHeader("content-range", `0-${rows.length - 1}/${rows.length}`);
    return answer(200, rows.map((r) => ({ created_at: "2026-12-24T10:00:00Z", ...r })).reverse());
  }
  const row = rows.find((r) => `eq.${r.reference}` === url.searchParams.get("reference"));
  if (req.method === "PATCH" && row) Object.assign(row, JSON.parse(body));
  res.writeHead(204).end();
});
const DB_PORT = 4326 + offset;
await new Promise((r) => database.listen(DB_PORT, "127.0.0.1", r));

// ---------- site ----------
const start = (port, env) =>
  spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { env: { ...process.env, ...env }, stdio: ["ignore", "ignore", "pipe"] });
const mailEnv = { SMTP_HOST: "127.0.0.1", SMTP_PORT: String(SMTP_PORT), SMTP_USER: "", SMTP_PASS: "", ENQUIRY_FROM: "website@glts.com.pk", ENQUIRY_TO: "" };
// Set here so that the real project in .env.local is never used by tests.
const dbEnv = { SUPABASE_URL: `http://127.0.0.1:${DB_PORT}`, SUPABASE_SECRET_KEY: "test-secret", ADMIN_USERNAME: "tester", ADMIN_PASSWORD: "correct horse battery" };
const noDb = { SUPABASE_URL: "", SUPABASE_SECRET_KEY: "", ADMIN_USERNAME: "", ADMIN_PASSWORD: "" };
const ports = only === "browser" ? [PORT] : [PORT, DOWN_PORT, SAVED_PORT];
const servers = [start(PORT, { ...mailEnv, ...dbEnv }), ...(only === "browser" ? [] : [start(DOWN_PORT, { ...mailEnv, ...noDb, SMTP_PORT: "4399" }), start(SAVED_PORT, { ...mailEnv, ...dbEnv, SMTP_PORT: "4399" })])];
const stop = () => { servers.forEach((s) => s.kill()); smtp.close(); database.close(); };
process.on("exit", () => servers.forEach((s) => s.kill()));
for (const port of ports) {
  for (let i = 0; ; i++) {
    try { await fetch(`http://localhost:${port}/robots.txt`); break; } catch { if (i > 60) throw new Error("Site did not start. Run npm run build first."); await new Promise((r) => setTimeout(r, 250)); }
  }
}
const get = (path, init) => fetch(BASE + path, { redirect: "manual", ...init });

// ---------- pages, metadata, links ----------
const sitemap = await (await get("/sitemap.xml")).text();
const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(LIVE, "") || "/");
check(pages.length >= 26, `sitemap has only ${pages.length} URLs`);
const links = new Set();
if (only !== "browser") {
const seen = { title: new Map(), description: new Map() };
const pick = (html, re) => html.match(re)?.[1] ?? "";
await Promise.all(pages.map(async (path) => {
  const response = await get(path);
  const html = await response.text();
  check(response.status === 200, `${path}: status ${response.status}`);
  const title = pick(html, /<title>(.*?)<\/title>/);
  const description = pick(html, /<meta name="description" content="(.*?)"/);
  for (const [kind, value] of [["title", title], ["description", description]]) {
    check(value, `${path}: no ${kind}`);
    check(!seen[kind].has(value), `${path}: same ${kind} as ${seen[kind].get(value)}`);
    seen[kind].set(value, path);
  }
  const plain = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
  check(plain(title).length <= 65, `${path}: title is ${plain(title).length} characters`);
  check(plain(description).length >= 110 && plain(description).length <= 165, `${path}: description is ${plain(description).length} characters`);
  const canonical = pick(html, /<link rel="canonical" href="(.*?)"/);
  check(canonical.replace(/\/$/, "") === (LIVE + path).replace(/\/$/, ""), `${path}: canonical is ${canonical}`);
  check((html.match(/<h1[ >]/g) ?? []).length === 1, `${path}: needs exactly one h1`);
  check(/<html lang="en-PK"/.test(html), `${path}: wrong lang`);
  for (const tag of ["og:title", "og:image", "og:url", "twitter:card"]) check(html.includes(`"${tag}"`), `${path}: missing ${tag}`);
  check(!/name="robots" content="[^"]*noindex/.test(html), `${path}: is noindex but in the sitemap`);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) {
    try { JSON.parse(json); checks++; } catch { problems.push(`${path}: invalid JSON-LD`); }
  }
  for (const [, href] of html.matchAll(/<a [^>]*?href="(\/[^"]*)"/g)) links.add(href.replace(/&amp;/g, "&"));
  for (const [, src] of html.matchAll(/<img [^>]*?src="(\/[^"]*)"/g)) links.add(src.replace(/&amp;/g, "&"));
  const claim = html.replace(/<[^>]+>/g, " ").match(/24\/7|genuine OEM|authori[sz]ed distributor|lorem ipsum/i);
  check(!claim, `${path}: contains "${claim?.[0]}"`);
}));
await Promise.all([...links].map(async (href) => { const s = (await get(href.split("#")[0])).status; check(s === 200, `broken link ${href}: ${s}`); }));

// ---------- status codes, redirects, robots ----------
for (const path of ["/nope", "/services/nope", "/products/nope", "/products/category/nope", "/products/category/controllers/page/9", "/resources/nope"]) {
  check((await get(path)).status === 404, `${path} should be 404`);
}
if (process.env.CATALOG_PREVIEW !== "true") {
  check((await get("/products/york-025-52739-000-liquid-temperature-sensor")).status === 404, "draft product is public");
  check(!(await (await get("/products")).text()).includes("025-52739-000"), "draft product data is in the catalog page");
}
for (const [from, to] of [["/index.html", "/"], ["/services.html", "/services"], ["/products.html", "/products"], ["/contacts.html", "/contact"], ["/pricing.html", "/request-quote"]]) {
  const r = await get(from);
  check(r.status === 308 && new URL(r.headers.get("location"), BASE).pathname === to, `${from} redirect: ${r.status} ${r.headers.get("location")}`);
}
check((await (await get("/contact")).text()).includes("https://wa.me/923442513971"), "WhatsApp link missing from the contact page");
// Same build, seen through other host names. fetch() cannot set Host.
const asHost = (host, path) => new Promise((resolve, reject) => {
  httpGet({ hostname: "localhost", port: PORT, path, headers: { host } }, (res) => { res.resume(); resolve(res); }).on("error", reject);
});
check((await asHost("glts-website.vercel.app", "/about")).headers["x-robots-tag"]?.includes("noindex"), "vercel.app address is indexable");
check(!(await asHost("glts.com.pk", "/about")).headers["x-robots-tag"], "live domain is set to noindex");
for (const [from, to] of [["/about", "/about"], ["/contacts.html", "/contact"]]) {
  const res = await asHost("www.glts.com.pk", from);
  check(res.statusCode === 308 && res.headers.location === `${LIVE}${to}`, `www${from} redirects to ${res.headers.location}`);
}
check((await get("/products?q=abc")).headers.get("x-robots-tag")?.includes("noindex"), "search results are indexable");
check((await (await get("/robots.txt")).text()).includes(`${LIVE}/sitemap.xml`), "robots.txt does not point to the sitemap");

// ---------- admin without a valid session ----------
for (const [label, headers] of [["no cookie", {}], ["a forged cookie", { cookie: `glts_admin=${Date.now() + 1e7}.${"A".repeat(43)}` }]]) {
  const id = "11111111-1111-4111-8111-111111111111";
  for (const path of ["", "/requests", "/clients", "/clients/new", `/clients/${id}`, "/quotations", "/quotations/new", `/quotations/${id}`, `/quotations/${id}/edit`, "/invoices", "/invoices/new", `/invoices/${id}`, `/invoices/${id}/edit`, `/print/${id}`, "/cash-flow", `/cash-flow/${id}`, "/expenses", "/salaries", "/staff", `/staff/${id}`, "/stock", "/stock/new", `/stock/${id}`, "/accounts"]) {
    const r = await get(`/admin${path}`, { headers });
    check(r.status === 307 && r.headers.get("location")?.endsWith("/admin/login"), `/admin${path} with ${label}: ${r.status}`);
    check(!(await r.text()).includes("Sign out"), `/admin${path} content shown with ${label}`);
  }
}
// The data request used for in-page navigation. Next.js first redirects it to add a cache marker, so follow.
const flight = await (await get("/admin/requests", { headers: { rsc: "1" }, redirect: "follow" })).text();
check(flight.includes("/admin/login") && !flight.includes("newest first"), "admin page data is not protected");
check((await get("/admin/login")).headers.get("x-robots-tag")?.includes("noindex"), "admin login is indexable");

// ---------- enquiry endpoint ----------
let visitor = 0;
const post = async (fields, { headers = {}, base = BASE, ip = `10.0.0.${++visitor}` } = {}) => {
  const r = await fetch(`${base}/api/enquiry`, { method: "POST", redirect: "manual", headers: { Accept: "application/json", "x-forwarded-for": ip, ...headers }, body: new URLSearchParams(fields) });
  return { status: r.status, location: r.headers.get("location"), body: await r.json().catch(() => null) };
};
const service = { type: "service", name: "Test Person", email: "test@example.com", service: "compressor-overhauling", city: "Karachi", message: "Compressor is noisy and trips." };
const sent = await post(service);
check(sent.status === 200 && sent.body.ok && mails.length === 1, `service enquiry: ${sent.status}`);
check(mails[0]?.rcpt.join() === "info@glts.com.pk,naqi.ahmed@glts.com.pk", `recipients: ${mails[0]?.rcpt}`);
check(/^Reply-To: test@example\.com$/m.test(mails[0]?.text ?? ""), "Reply-To is not the visitor");
check(/^From: .*<website@glts\.com\.pk>$/m.test(mails[0]?.text ?? ""), "From is not the site address");
check(mails[0]?.text.includes(sent.body.reference), "reference missing from the email");
check(rows.length === 1 && rows[0].reference === sent.body.reference && rows[0].city === "Karachi" && rows[0].email_sent === true, `service enquiry not saved correctly: ${JSON.stringify(rows)}`);
check((await post({ ...service, service: "solar-services" }, { base: `http://localhost:${SAVED_PORT}` })).status === 200 && rows.pop().service === "solar-services", "solar enquiry was not saved");
clash = true;
const parts = await post({ type: "parts", name: "Test", phone: "021 1234567", partNumber: "ABC-1", quantity: "2" });
check(parts.status === 200 && mails[1]?.text.includes("ABC-1"), `parts enquiry: ${parts.status}`);
check((await post({ type: "parts", name: "Test", phone: "021 1234567", partNumber: "X", productId: "fake", quantity: "2" })).status === 422, "unknown product ID accepted");
check(rows.length === 2 && rows[1].quantity === 2 && rows[1].reference === parts.body.reference, "duplicate reference was not retried");
const invalid = await post({ type: "service" });
check(invalid.status === 422 && invalid.body.errors.name, "missing fields accepted");
check((await post({ ...service, contact_url: "http://spam" })).status === 400, "honeypot ignored");
check((await post(service, { headers: { Origin: "https://evil.example" } })).status === 403, "other origin accepted");
check((await post({ ...service, message: "x".repeat(40_000) })).status === 413, "oversized body accepted");
check(mails.length === 2 && rows.length === 2, "a rejected enquiry was emailed or saved");
const noScript = await post(service, { headers: { Accept: "text/html" } });
check(noScript.status === 303 && noScript.location.endsWith("result=sent"), `no-JavaScript post: ${noScript.status} ${noScript.location}`);
const codes = [];
for (let i = 0; i < 6; i++) codes.push((await post({ type: "service" }, { ip: "10.9.9.9" })).status);
check(codes.slice(0, 5).every((c) => c === 422) && codes[5] === 429, `rate limit: ${codes}`);
const down = await post(service, { base: `http://localhost:${DOWN_PORT}` });
check(down.status === 502 && down.body.ok === false, `mail failure reported as ${down.status}`);
const savedOnly = await post(service, { base: `http://localhost:${SAVED_PORT}` });
check(savedOnly.status === 200 && rows.at(-1).reference === savedOnly.body.reference && rows.at(-1).email_sent === false, `saved without email: ${savedOnly.status}`);
await new Promise((r) => { database.close(r); database.closeAllConnections(); });
const mailOnly = await post(service);
check(mailOnly.status === 200 && mails.at(-1).text.includes(mailOnly.body.reference), `database down, email up: ${mailOnly.status}`);
check((await post(service, { base: `http://localhost:${SAVED_PORT}` })).status === 502, "loss of both database and email reported as success");

}

// ---------- browser: layout, accessibility, interaction ----------
const chrome = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"].find((p) => p && existsSync(p));
if (only === "http") { /* skipped */ }
else if (!chrome) console.log("Chrome not found: browser checks skipped. Set CHROME_PATH to run them.");
else {
  const { default: puppeteer } = await import("puppeteer-core");
  const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
  // Chrome throttles background tabs, so each viewport gets its own browser.
  const launch = () => puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 20_000 });
  if (shots) mkdirSync(shots, { recursive: true });
  const targets = [...pages, "/products?q=zzz-123", "/request-quote?type=parts&part=ABC-1", "/request-quote?type=project", "/admin/login", "/nope"];
  if (process.env.CATALOG_PREVIEW === "true") targets.push("/products/york-025-52739-000-liquid-temperature-sensor", "/products?q=02552739000");
  const newPage = async (browser, width, label) => {
    const page = await browser.newPage();
    await page.setViewport({ width, height: width < 700 ? 800 : 900 });
    page.on("pageerror", (e) => problems.push(`${label()} script error: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error" && !/404|422/.test(m.text())) problems.push(`${label()} console: ${m.text()}`); });
    return page;
  };
  await Promise.all([320, 768, 1024, 1280, 1440].map(async (width) => {
    let path = "";
    const browser = await launch();
    const page = await newPage(browser, width, () => `${path} @${width}`);
    for (path of targets) {
      await page.goto(BASE + path, { waitUntil: "load" });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check(wide <= 0, `${path} @${width}: ${wide}px horizontal overflow`);
      if (path === pages[0]) {
        const wrapped = await page.$$eval("header a", (a) => a.filter((x) => x.innerText && !x.querySelector("img") && x.offsetParent && (() => { const r = document.createRange(); r.selectNodeContents([...x.childNodes].find((n) => n.nodeType === 3) ?? x); return r.getBoundingClientRect().height > 30; })()).map((x) => x.innerText));
        check(wrapped.length === 0, `header @${width}: wraps at ${wrapped}`);
      }
      if (width === 320 || width === 1440) {
        await page.addScriptTag({ path: axePath });
        const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => `${v.id} (${v.nodes[0].target})`));
        check(violations.length === 0, `${path} @${width}: ${violations.join("; ")}`);
      }
      if (shots && (width === 320 || width === 1440)) {
        await page.evaluate(async () => { for (const i of document.images) i.loading = "eager"; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
        await page.screenshot({ path: `${shots}/${width}${path.replace(/[^a-z0-9]+/gi, "_")}.png`, fullPage: true });
      }
    }
    await browser.close();
  }));

  const browser = await launch();
  const page = await newPage(browser, 1440, () => "interaction");
  // Not "networkidle": on repeat visits Chrome may never report Next.js's finished prefetches as finished.
  const visit = async (url) => { await page.goto(url, { waitUntil: "load" }); await new Promise((r) => setTimeout(r, 500)); };
  await visit(`${BASE}/`);
  await page.click('[aria-controls="services-menu"]');
  check(await page.$eval("#services-menu", (e) => !e.hidden && e.querySelectorAll("a").length === 6), "services menu did not open");
  await page.keyboard.press("Escape");
  check(await page.$eval("#services-menu", (e) => e.hidden), "Escape did not close the services menu");
  await page.type("#home-part-search", "ABC-999");
  await Promise.all([page.waitForNavigation(), page.keyboard.press("Enter")]);
  await page.waitForFunction(() => document.body.innerText.includes("is not in the online catalog"));
  await page.evaluate(() => [...document.querySelectorAll("a")].find((a) => a.textContent === "Request this part").click());
  await page.waitForSelector("#partNumber");
  check((await page.$eval("#partNumber", (e) => e.value)) === "ABC-999", "part number was not prefilled");
  await page.click("main form button:not([type])");
  await page.waitForSelector('[role="alert"] li');
  check(await page.$eval("#name", (e) => e.getAttribute("aria-invalid") === "true"), "errors are not linked to fields");
  check((await page.$eval("#partNumber", (e) => e.value)) === "ABC-999", "form lost its values after an error");
  await page.type("#name", "Browser Test");
  await page.type("#email", "browser@example.com");
  const before = mails.length;
  await page.click("main form button:not([type])");
  await page.waitForFunction(() => document.body.innerText.includes("Your enquiry has been sent"));
  check(mails.length === before + 1 && mails.at(-1).text.includes("ABC-999"), "browser enquiry was not delivered");

  // Admin: five attempts are allowed, then even the right password is refused.
  const signIn = async (password) => {
    await page.waitForSelector("main form button:not([disabled])");
    await page.$eval("#username", (e) => { e.value = ""; });
    await page.type("#username", "tester");
    await page.type("#password", password);
    const answer = page.waitForResponse((r) => r.request().method() === "POST");
    await page.click("main form button");
    await answer;
  };
  const alertSays = (text) => page.waitForFunction((t) => document.querySelector('main [role="alert"]')?.textContent.includes(t), {}, text);
  await visit(`${BASE}/admin`);
  check(new URL(page.url()).pathname === "/admin/login", "admin did not ask for a login");
  await signIn("wrong password");
  await alertSays("is wrong");
  await signIn("correct horse battery");
  await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Overview");
  await visit(`${BASE}/admin/requests`);
  const [cookie] = (await page.cookies()).filter((c) => c.name === "glts_admin");
  check(cookie?.httpOnly && cookie.secure && cookie.path === "/admin", "admin session cookie is not protected");
  await page.click("details summary");
  check(await page.$eval("details", (e) => e.open && e.innerText.includes("ABC-999") && e.innerText.includes("browser@example.com")), "admin does not show the saved enquiry");
  for (const width of [320, 1440]) {
    await page.setViewport({ width, height: 900 });
    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `/admin/requests @${width}: horizontal overflow`);
    await page.addScriptTag({ path: axePath });
    const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => `${v.id} (${v.nodes[0].target})`));
    check(found.length === 0, `/admin/requests @${width}: ${found.join("; ")}`);
    if (shots) await page.screenshot({ path: `${shots}/${width}_admin.png` });
  }
  await page.click("header form button");
  await page.waitForSelector("#password");
  check(!(await page.cookies()).some((c) => c.name === "glts_admin"), "signing out kept the session");
  for (let i = 0; i < 3; i++) { await signIn("wrong password"); await alertSays("is wrong"); }
  await signIn("correct horse battery");
  await alertSays("Too many attempts");
  checks++;

  // Solar page: the diagram, the size estimate and the way to the form
  await visit(`${BASE}/`);
  const brand = () => page.$eval("header a", (e) => `${e.innerText} ${e.querySelector("img").src}`);
  check(/Technical Services[^]*glts-logo/.test(await brand()), "home does not show the GLTS logo");
  check((await page.$$('a[href*="facebook.com"], a[href*="instagram.com"]')).length === 0, "home links the solar social pages");
  const glts = await page.$$eval('a[href^="tel:"], a[href^="https://wa.me/"], a[href^="mailto:"]', (a) => a.map((e) => e.href));
  check(glts.length > 0 && glts.every((h) => /922136640037|923442513971|info@glts|naqi\.ahmed@glts/.test(h)), `home page contacts: ${glts}`);
  await page.evaluate(() => document.querySelector('header nav a[href="/solar-services"]').click());
  await page.waitForFunction(() => document.querySelector("h1")?.textContent === "GreenLeaf Solar Services");
  check(/Solar Solutions[^]*greenleaf-solar/.test(await brand()), "solar page does not show the solar logo");
  await page.click('input[name="system"][value="ongrid"]');
  await page.click('input[name="moment"][value="outage"]');
  check((await page.$eval("main", (e) => e.innerText)).includes("The inverter switches off, even in full sun") && (await page.$$("svg .flow")).length === 0, "solar diagram does not follow the choices");
  check((await page.$$("iframe")).length === 0, "solar page loads Facebook before a video is asked for");
  await page.setRequestInterception(true);
  const block = (r) => (r.url().includes("facebook.com") ? r.abort() : r.continue());
  page.on("request", block);
  await page.click("#projects button");
  check((await page.$eval("#projects iframe", (e) => e.src)).startsWith("https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F"), "project video does not open");
  page.off("request", block);
  await page.setRequestInterception(false);
  const numbers = () => page.$$eval('a[href^="tel:"], a[href^="https://wa.me/"], a[href^="mailto:"]', (a) => [...new Set(a.map((e) => e.getAttribute("href").replace(/\?.*/, "")))].sort().join(" "));
  check((await numbers()) === "https://wa.me/923292261934 mailto:noman.bari@glts.com.pk tel:+923292261934", `solar page contacts: ${await numbers()}`);
  const social = () => page.$$eval('footer a[href*="facebook.com"], footer a[href*="instagram.com"]', (a) => a.length);
  check((await social()) === 2, "solar footer does not link both social pages");
  const calc = () => page.$eval("#calculator", (e) => e.innerText.replace(/\s+/g, " "));
  check(/Solar panels [\d.]+ kW/.test(await calc()) && (await calc()).includes("Batteries"), "solar calculator shows no estimate");
  check(!(await calc()).includes("With your prices"), "solar calculator shows savings before any price is typed");
  // With another site's frame open, Chrome loses a click sent before it has redrawn after a scroll. A person cannot click that fast.
  await page.$eval("#calculator", (e) => e.scrollIntoView());
  await new Promise((r) => setTimeout(r, 200));
  await page.click('input[name="calc-system"][value="ongrid"]');
  check(!(await calc()).includes("Batteries"), "on-grid estimate lists batteries");
  await page.click("#calculator details summary");
  await page.evaluate(() => { const e = [...document.querySelectorAll("#calculator label")].find((l) => l.textContent.startsWith("You pay for a unit")).querySelector("input"); e.focus(); });
  await page.keyboard.type("40");
  check((await calc()).includes("With your prices"), "solar calculator ignores the typed price");
  await page.click('input[name="calc-mode"][value="loads"]');
  await page.evaluate(() => [...document.querySelectorAll("#calculator button")].find((b) => b.textContent === "Clear").click());
  check((await calc()).includes("Add at least one appliance"), "solar calculator does not ask for appliances");
  await page.select("#calculator select[class~=field]:not(:has(option[value='lithium'])):has(option[value='other'])", "Fridge");
  check((await calc()).includes("Total: 0.6 kWh by day and 0.3 kWh at night"), "added appliance is not counted");
  if (shots) await page.screenshot({ path: `${shots}/calculator.png`, fullPage: true });
  await page.evaluate(() => [...document.querySelectorAll("#calculator a")].find((a) => a.textContent === "Request a quote with this").click());
  await page.waitForSelector("#message");
  check((await page.$eval("#message", (e) => e.value)).includes("1 × Fridge"), "the estimate did not reach the quote form");
  await page.goto(`${BASE}/request-quote?service=solar-services`);
  check((await page.$eval("#service", (e) => e.value)) === "solar-services", "solar was not chosen in the quote form");

  await page.goto(`${BASE}/request-quote?service=heat-exchanger-descaling`);
  check((await page.$eval("#service", (e) => e.value)) === "heat-exchanger-descaling", "service was not prefilled");
  await page.setViewport({ width: 390, height: 800 });
  await visit(`${BASE}/`);
  await page.click('[aria-controls="mobile-menu"]');
  if (shots) await page.screenshot({ path: `${shots}/menu.png` });
  await page.evaluate(() => document.querySelector('#mobile-menu a[href="/services/hvac-mep-projects"]').click());
  await page.waitForFunction(() => location.pathname === "/services/hvac-mep-projects" && document.querySelector("#mobile-menu").hidden);
  checks++;
  await browser.close();
}

stop();
console.log(problems.length ? `${problems.length} problem(s) in ${checks} checks:\n- ${problems.join("\n- ")}` : `All ${checks} site checks passed (${pages.length} pages, ${links.size} links and images).`);
process.exit(problems.length ? 1 : 0);
