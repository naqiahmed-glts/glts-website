"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { getCategory } from "@/content/categories";
import { addDays, isMonth, quotationStatuses, sequenceOf, showMonth, taxTypes, today, totals, type Item, type TaxType } from "@/lib/crm/calc";
import { crm, getClient, getDocument, getEmployee, getInvoice, getProduct, listEmployees } from "@/lib/crm/data";
import { check, go, Invalid, isId, reader, save, type FormState } from "@/lib/crm/form";
import { CATALOG_TAG } from "@/lib/supabase";

// Every action goes through crm(), which checks the login before anything is read or written.

export async function saveClient(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const days = f.amount("payment_days", "payment days", { max: 365, empty: 60 });
    if (!Number.isInteger(days)) throw new Invalid("Enter payment days as a whole number.");
    const row = {
      name: f.required("name", "the client's name"),
      contact_person: f.optional("contact_person", "the contact person"),
      phone: f.optional("phone", "the phone number"),
      email: f.optional("email", "the email"),
      address: f.optional("address", "the address", 500),
      ntn: f.optional("ntn", "the NTN"),
      strn: f.optional("strn", "the sales tax number"),
      notes: f.optional("notes", "the notes", 2000),
      payment_days: days,
      active: f.raw("active") !== "no",
    };
    const id = f.optionalId("id");
    const taken = "There is already a client with that name.";
    if (id) {
      check((await db.from("clients").update(row).eq("id", id)).error, taken);
      return "Client saved.";
    }
    const { data, error } = await db.from("clients").insert(row).select("id").single();
    check(error, taken);
    go(`/admin/clients/${data!.id}`);
  });
}

function readItems(text: string): Item[] {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { /* reported below */ }
  if (!Array.isArray(raw)) throw new Invalid("The items could not be read. Reload the page and try again.");
  const items = raw
    .map((r) => ({ quantity: Number(String(r?.quantity ?? "").replace(/,/g, "")), price: Number(String(r?.price ?? "").replace(/,/g, "")), description: String(r?.description ?? "").trim(), unit: String(r?.unit ?? "").trim(), ...(isId(r?.product_id) && { product_id: r.product_id }) }))
    .filter((r) => r.description || r.price);
  if (!items.length) throw new Invalid("Add at least one item.");
  if (items.length > 200) throw new Invalid("Use at most 200 items.");
  items.forEach((r, i) => {
    if (!r.description) throw new Invalid(`Describe item ${i + 1}.`);
    if (r.description.length > 2000 || r.unit.length > 20) throw new Invalid(`Shorten the text of item ${i + 1}.`);
    if (!(r.quantity > 0 && r.quantity < 1e7)) throw new Invalid(`Enter a quantity above zero for item ${i + 1}.`);
    if (!(r.price >= 0 && r.price < 1e10)) throw new Invalid(`Check the price of item ${i + 1}.`);
  });
  return items;
}

export async function saveDocument(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const kind = f.raw("kind") === "quotation" ? "quotation" : "invoice";
    const taxType = f.raw("tax_type") as TaxType;
    if (!Object.hasOwn(taxTypes, taxType)) throw new Invalid("Choose the type of invoice.");
    const client = await getClient(f.id("client_id", "a client"));
    if (!client) throw new Invalid("Choose a client.");
    const id = f.optionalId("id");
    const before = id ? await getDocument(id) : null;
    if (id && (before?.kind !== kind || before.status === "cancelled")) throw new Invalid("This document can no longer be changed.");

    const number = f.required("number", "a number", 40);
    const seq = sequenceOf(number);
    if (!seq) throw new Invalid(`The number needs digits, such as ${taxTypes[taxType].example}.`);
    const items = readItems(f.raw("items"));
    const rates = {
      tax: taxType === "none" ? 0 : f.amount("tax_rate", "the sales tax rate", { max: 100 }),
      incomeWht: kind === "invoice" ? f.amount("income_wht_rate", "the income tax deducted", { max: 100, empty: 0 }) : 0,
      salesWht: kind === "invoice" ? f.amount("sales_wht_rate", "the sales tax deducted", { max: 100, empty: 0 }) : 0,
    };
    const t = totals(items, rates);
    const submitted = kind === "invoice" ? f.optionalDate("submitted_on", "the submitted date") : null;
    const row = {
      kind, number, seq, tax_type: taxType, client_id: client.id, items,
      buyer: { name: client.name, address: client.address, phone: client.phone, ntn: client.ntn, strn: client.strn },
      issued_on: f.date("issued_on", "the date"),
      submitted_on: submitted,
      due_on: kind === "invoice" ? (f.optionalDate("due_on", "the due date") ?? (submitted && addDays(submitted, client.payment_days))) : null,
      valid_until: kind === "quotation" ? f.optionalDate("valid_until", "the valid-until date") : null,
      reference: f.optional("reference", "the reference"),
      location: f.optional("location", "the location"),
      terms: f.optional("terms", "the terms", 4000),
      notes: f.optional("notes", "the notes", 2000),
      tax_rate: rates.tax, income_wht_rate: rates.incomeWht, sales_wht_rate: rates.salesWht,
      subtotal: t.subtotal, tax: t.tax, total: t.total, income_wht: t.income_wht, sales_wht: t.sales_wht,
    };
    const taken = `${kind === "invoice" ? "Invoice" : "Quotation"} number ${number} is already used.`;
    const folder = kind === "invoice" ? "invoices" : "quotations";
    if (id) {
      check((await db.from("documents").update(row).eq("id", id)).error, taken);
      updateTag(CATALOG_TAG); // Stock may have changed.
      // Payments follow the invoice to its new client.
      if (before!.client_id !== client.id) check((await db.from("transactions").update({ client_id: client.id }).eq("document_id", id).is("voided_at", null)).error);
      go(`/admin/${folder}/${id}`);
    }
    const quotation = kind === "invoice" ? f.optionalId("quotation_id") : null;
    const { data, error } = await db.from("documents").insert({ ...row, quotation_id: quotation, status: kind === "invoice" ? "open" : "draft" }).select("id").single();
    check(error, taken);
    updateTag(CATALOG_TAG);
    // The client's next invoice of this type starts with the same deductions. Not worth failing over: the invoice is already saved.
    if (kind === "invoice" && taxType !== "none") {
      const { error: notKept } = await db.from("clients").update(taxType === "gst" ? { goods_income_wht: rates.incomeWht, goods_sales_wht: rates.salesWht } : { services_income_wht: rates.incomeWht, services_sales_wht: rates.salesWht }).eq("id", client.id);
      if (notKept) console.error(`Client deductions not kept (${notKept.code || "no response"})`);
    }
    if (quotation) await db.from("documents").update({ status: "accepted" }).eq("id", quotation).eq("kind", "quotation");
    go(`/admin/${folder}/${data!.id}`);
  });
}

export async function setQuotationStatus(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const f = reader(form);
    const status = f.raw("status");
    if (!Object.hasOwn(quotationStatuses, status)) throw new Invalid("Choose a status.");
    check((await (await crm()).from("documents").update({ status }).eq("id", f.id("id", "a quotation")).eq("kind", "quotation")).error);
    return "Status saved.";
  });
}

export async function submitInvoice(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const invoice = await getInvoice(f.id("id", "an invoice"));
    const client = invoice && (await getClient(invoice.client_id));
    if (!client) throw new Invalid("That invoice was not found.");
    const submitted = f.date("submitted_on", "the submitted date");
    check((await db.from("documents").update({ submitted_on: submitted, due_on: addDays(submitted, client.payment_days) }).eq("id", invoice.id)).error);
    return "Submitted date saved.";
  });
}

export async function cancelInvoice(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    check((await (await crm()).from("documents").update({ status: "cancelled" }).eq("id", reader(form).id("id", "an invoice")).eq("kind", "invoice")).error);
    updateTag(CATALOG_TAG);
    return "Invoice cancelled.";
  });
}

/** Closes a small gap, such as a rupee of rounding or a deduction that differed from the estimate. */
export async function writeOff(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const invoice = await getInvoice(reader(form).id("id", "an invoice"));
    if (!invoice || invoice.balance <= 0) throw new Invalid("There is nothing left to write off.");
    // The old value is part of the condition, so a second click cannot write off twice.
    check((await db.from("documents").update({ adjustment: Number((invoice.adjustment + invoice.balance).toFixed(2)) }).eq("id", invoice.id).eq("adjustment", invoice.adjustment)).error);
    return "The remaining balance was written off.";
  });
}

export async function recordPayment(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const invoice = await getInvoice(f.id("id", "an invoice"));
    if (!invoice) throw new Invalid("That invoice was not found.");
    const note = f.optional("note", "the note");
    check((await db.from("transactions").insert({
      kind: "invoice_payment", direction: "in", category: "Invoice payment", document_id: invoice.id, client_id: invoice.client_id,
      happened_on: f.date("happened_on", "the date"),
      account_id: f.id("account_id", "the account that received it"),
      amount: f.amount("amount", "the amount", { min: 0.01 }),
      description: `${invoice.client_name}, invoice ${invoice.number}${note ? `: ${note}` : ""}`,
    })).error);
    return "Payment recorded.";
  });
}

export async function saveEntry(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const direction = f.raw("direction");
    if (direction !== "in" && direction !== "out" && direction !== "transfer") throw new Invalid("Choose money in, money out or transfer.");
    const transfer = direction === "transfer";
    const account = f.id("account_id", "an account");
    const to = transfer ? f.id("to_account_id", "the account that receives the transfer") : null;
    if (account === to) throw new Invalid("Choose two different accounts.");
    const row = {
      kind: transfer ? "transfer" : "general", direction, account_id: account, to_account_id: to,
      happened_on: f.date("happened_on", "the date"),
      amount: f.amount("amount", "the amount", { min: 0.01 }),
      description: f.optional("description", "the description", 500) ?? (transfer ? "Transfer" : f.required("description", "a description")),
      category: transfer ? "Transfer" : f.required("category", "a category", 60),
      client_id: transfer ? null : f.optionalId("client_id"),
    };
    const id = f.optionalId("id");
    if (id) {
      check((await db.from("transactions").update(row).eq("id", id).in("kind", ["general", "transfer"]).is("voided_at", null)).error);
      go(`/admin/cash-flow?month=${row.happened_on.slice(0, 7)}`);
    }
    check((await db.from("transactions").insert(row)).error);
    return "Entry added.";
  });
}

export async function voidEntry(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    check((await (await crm()).from("transactions").update({ voided_at: new Date().toISOString() }).eq("id", reader(form).id("id", "an entry")).is("voided_at", null)).error);
    return "Entry removed from the accounts.";
  });
}

export async function saveAccount(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const row = {
      name: f.required("name", "the account name", 80),
      type: f.raw("type") === "cash" ? "cash" : "bank",
      opening_balance: f.amount("opening_balance", "the opening balance", { min: -99_999_999_999, empty: 0 }),
      active: f.raw("active") !== "no",
    };
    const id = f.optionalId("id");
    const taken = "There is already an account with that name.";
    check(id ? (await db.from("accounts").update(row).eq("id", id)).error : (await db.from("accounts").insert(row)).error, taken);
    return id ? "Account saved." : "Account added.";
  });
}

export async function saveEmployee(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const row = {
      name: f.required("name", "the name", 100),
      job_title: f.optional("job_title", "the job title"),
      phone: f.optional("phone", "the phone number"),
      notes: f.optional("notes", "the notes", 2000),
      salary: f.amount("salary", "the monthly salary", { empty: 0 }),
      allowance: f.amount("allowance", "the monthly allowance", { empty: 0 }),
      active: f.raw("active") !== "no",
    };
    const id = f.optionalId("id");
    const taken = "There is already a person with that name.";
    if (id) {
      check((await db.from("employees").update(row).eq("id", id)).error, taken);
      return "Saved.";
    }
    const { data, error } = await db.from("employees").insert(row).select("id").single();
    check(error, taken);
    go(`/admin/staff/${data!.id}`);
  });
}

export async function recordLoan(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const person = await getEmployee(f.id("employee_id", "a person"));
    if (!person) throw new Invalid("That person was not found.");
    const given = f.raw("loan") === "given";
    const amount = f.amount("amount", "the amount", { min: 0.01 });
    if (!given && amount > person.loan_balance) throw new Invalid(`That is more than the loan of Rs ${person.loan_balance.toLocaleString("en-US")} still owed.`);
    const note = f.optional("note", "the note");
    check((await db.from("transactions").insert({
      kind: given ? "loan_given" : "loan_repaid", direction: given ? "out" : "in", category: "Staff loans", employee_id: person.id, amount,
      happened_on: f.date("happened_on", "the date"),
      account_id: f.id("account_id", "an account"),
      description: `Loan ${given ? "to" : "repaid by"} ${person.name}${note ? `: ${note}` : ""}`,
    })).error);
    return given ? "Loan recorded." : "Repayment recorded.";
  });
}

export async function createPayroll(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const month = reader(form).raw("month");
    if (!isMonth(month)) throw new Invalid("Choose a month.");
    const staff = (await listEmployees()).filter((e) => e.active && e.salary > 0);
    if (!staff.length) throw new Invalid("Add staff with a monthly salary first.");
    // People already on the sheet are left as they are.
    check((await db.from("payroll").upsert(staff.map((e) => ({ employee_id: e.id, month: `${month}-01`, salary: e.salary, allowance: e.allowance })), { onConflict: "employee_id,month", ignoreDuplicates: true })).error);
    return `Salary sheet ready for ${showMonth(month)}.`;
  });
}

export async function savePayroll(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const id = f.id("id", "a salary");
    const { data: old, error } = await db.from("payroll").select("employee_id,loan_deduction").eq("id", id).single();
    check(error);
    const row = {
      salary: f.amount("salary", "the salary", { empty: 0 }),
      allowance: f.amount("allowance", "the allowance", { empty: 0 }),
      bonus: f.amount("bonus", "the bonus", { empty: 0 }),
      loan_deduction: f.amount("loan_deduction", "the loan deduction", { empty: 0 }),
      other_deduction: f.amount("other_deduction", "other deductions", { empty: 0 }),
      notes: f.optional("notes", "the notes", 500),
    };
    const owed = ((await getEmployee(old!.employee_id))?.loan_balance ?? 0) + Number(old!.loan_deduction);
    if (row.loan_deduction > Math.max(0, owed)) throw new Invalid(`The loan deduction is more than the Rs ${Math.max(0, owed).toLocaleString("en-US")} still owed.`);
    if (row.salary + row.allowance + row.bonus < row.loan_deduction + row.other_deduction) throw new Invalid("The deductions are more than the salary.");
    check((await db.from("payroll").update(row).eq("id", id)).error);
    return "Salary saved.";
  });
}

export async function paySalary(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const id = f.id("id", "a salary");
    const { data: pay, error } = await db.from("payroll_status").select("employee_id,employee_name,month").eq("id", id).single();
    check(error);
    check((await db.from("transactions").insert({
      kind: "salary", direction: "out", category: "Salaries", payroll_id: id, employee_id: pay!.employee_id,
      happened_on: f.date("happened_on", "the date"),
      account_id: f.id("account_id", "the account to pay from"),
      amount: f.amount("amount", "the amount", { min: 0.01 }),
      description: `Salary ${pay!.employee_name}, ${showMonth(pay!.month)}`,
    })).error);
    return "Salary payment recorded.";
  });
}

const slugify = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 80).replace(/^-+|-+$/g, "");

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const category = f.raw("category");
    if (category && !getCategory(category)) throw new Invalid("Choose a category.");
    const row = {
      name: f.required("name", "the name", 150),
      brand: f.optional("brand", "the brand", 60),
      part_number: f.optional("part_number", "the part number", 80),
      category: category || null,
      description: f.optional("description", "the description", 3000),
      unit: f.raw("unit") ? f.required("unit", "the unit", 20) : "Nos",
      price: f.raw("price") ? f.amount("price", "the selling price") : null,
      reorder_at: f.amount("reorder_at", "the reorder level", { empty: 0 }),
      shelf: f.optional("shelf", "the shelf", 100),
      notes: f.optional("notes", "the notes", 2000),
      on_website: f.raw("on_website") === "yes",
      active: f.raw("active") !== "no",
    };
    const taken = "That brand and part number is already in stock.";
    const id = f.optionalId("id");
    if (id) {
      check((await db.from("products").update(row).eq("id", id)).error, taken);
      updateTag(CATALOG_TAG);
      return "Item saved.";
    }
    const quantity = f.amount("quantity", "the quantity", { empty: 0 });
    const cost = f.raw("unit_cost") ? f.amount("unit_cost", "the cost") : null;
    const base = slugify([row.brand, row.part_number, row.name].filter(Boolean).join(" ")) || "part";
    // The address must be free; the number at the end only appears when it is not.
    const { data: same, error: failed } = await db.from("products").select("slug").like("slug", `${base}%`).limit(1000);
    check(failed);
    const used = new Set(["category", ...(same ?? []).map((p) => p.slug)]);
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    const { data, error } = await db.from("products").insert({ ...row, slug }).select("id").single();
    check(error, taken);
    if (quantity > 0) check((await db.from("stock_moves").insert({ product_id: data!.id, kind: "opening", quantity, unit_cost: cost, happened_on: today() })).error);
    updateTag(CATALOG_TAG);
    go(`/admin/stock/${data!.id}`);
  });
}

export async function moveStock(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const product = await getProduct(f.id("product_id", "an item"));
    if (!product) throw new Invalid("That item was not found.");
    const kind = f.raw("kind");
    if (kind !== "purchase" && kind !== "returned" && kind !== "used" && kind !== "correction") throw new Invalid("Choose what happened.");
    const typed = f.amount("quantity", "the quantity", { min: kind === "correction" ? 0 : 0.01 });
    // A correction states what was counted; the difference is what gets recorded.
    const quantity = kind === "used" ? -typed : kind === "correction" ? Number((typed - product.on_hand).toFixed(3)) : typed;
    if (!quantity) throw new Invalid("The count already matches the stock.");
    check((await db.from("stock_moves").insert({
      product_id: product.id, kind, quantity, happened_on: f.date("happened_on", "the date"), note: f.optional("note", "the note"),
      unit_cost: kind === "purchase" && f.raw("unit_cost") ? f.amount("unit_cost", "the cost") : null,
    })).error);
    updateTag(CATALOG_TAG);
    return "Stock updated.";
  });
}

export async function voidStockMove(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    check((await (await crm()).from("stock_moves").update({ voided_at: new Date().toISOString() }).eq("id", reader(form).id("id", "an entry")).is("document_id", null).is("voided_at", null)).error);
    updateTag(CATALOG_TAG);
    return "Entry removed.";
  });
}

/** The browser shrinks the photo to a JPEG first; an empty file removes the current one. */
export async function savePhoto(_: FormState, form: FormData): Promise<FormState> {
  return save(async () => {
    const db = await crm();
    const f = reader(form);
    const product = await getProduct(f.id("id", "an item"));
    if (!product) throw new Invalid("That item was not found.");
    const file = form.get("photo");
    let row: { photo: string | null; photo_width: number | null; photo_height: number | null } = { photo: null, photo_width: null, photo_height: null };
    if (file instanceof File && file.size) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const [width, height] = [Number(f.raw("width")), Number(f.raw("height"))];
      const sane = [width, height].every((n) => Number.isInteger(n) && n > 0 && n <= 4000);
      if (bytes.length > 3_000_000 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || !sane) throw new Invalid("This photo could not be used. Try another one.");
      row = { photo: `${randomUUID()}.jpg`, photo_width: width, photo_height: height };
      const { error } = await db.storage.from("product-photos").upload(row.photo!, bytes, { contentType: "image/jpeg" });
      if (error) {
        console.error("Photo upload failed");
        throw new Invalid("The photo could not be uploaded. Try again.");
      }
    }
    check((await db.from("products").update(row).eq("id", product.id)).error);
    if (product.photo) await db.storage.from("product-photos").remove([product.photo]);
    updateTag(CATALOG_TAG);
    return row.photo ? "Photo saved." : "Photo removed.";
  });
}
