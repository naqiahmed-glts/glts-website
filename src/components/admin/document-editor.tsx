"use client";

import { useState } from "react";
import { saveDocument } from "@/app/admin/crm-actions";
import { addDays, money, nextNumber, taxTypes, totals, type DocumentKind, type TaxType } from "@/lib/crm/calc";
import type { Client, Doc, Product } from "@/lib/crm/data";
import { ActionForm } from "./form";
import { Field } from "./ui";

type Row = { key: number; quantity: string; description: string; unit: string; price: string; product_id?: string };
export type StockChoice = Pick<Product, "id" | "name" | "brand" | "part_number" | "unit" | "price" | "on_hand" | "active">;
const num = (s: string) => Number(s.replace(/,/g, "")) || 0;

/** `doc` is the document being edited; `from` is a quotation that a new invoice is copied from. */
export function DocumentEditor({ kind, clients, last, date, doc, from, clientId = "", products }: {
  kind: DocumentKind; clients: Client[]; last: Record<TaxType | "quotation", number>; date: string; doc?: Doc; from?: Doc; clientId?: string; products: StockChoice[];
}) {
  const start = doc ?? from;
  const suggest = (t: TaxType, day: string) => nextNumber(kind, t, last[kind === "quotation" ? "quotation" : t], day);
  const whtFor = (id: string, t: TaxType) => {
    const c = clients.find((x) => x.id === id);
    if (!c || t === "none") return ["0", "0"];
    return t === "gst" ? [String(c.goods_income_wht), String(c.goods_sales_wht)] : [String(c.services_income_wht), String(c.services_sales_wht)];
  };
  const firstTax = start?.tax_type ?? "gst";
  const [client, setClient] = useState(start?.client_id ?? clientId);
  const [tax, setTax] = useState<TaxType>(firstTax);
  const [taxRate, setTaxRate] = useState(String(start?.tax_rate ?? taxTypes[firstTax].rate));
  const [issued, setIssued] = useState(doc?.issued_on ?? date);
  const [number, setNumber] = useState(doc?.number ?? suggest(firstTax, date));
  const [numberTyped, setNumberTyped] = useState(Boolean(doc));
  const [wht, setWht] = useState(doc ? [String(doc.income_wht_rate), String(doc.sales_wht_rate)] : whtFor(client, firstTax));
  const [rows, setRows] = useState<Row[]>(() => start?.items.map((r, key) => ({ key, quantity: String(r.quantity), description: r.description, unit: r.unit, price: String(r.price), product_id: r.product_id })) ?? [{ key: 0, quantity: "1", description: "", unit: "Nos", price: "" }]);

  const items = rows.map((r) => ({ quantity: num(r.quantity), description: r.description, unit: r.unit, price: num(r.price) }));
  const t = totals(items, { tax: tax === "none" ? 0 : num(taxRate), incomeWht: num(wht[0]), salesWht: num(wht[1]) });
  const change = (key: number, patch: Partial<Row>) => setRows(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const noun = kind === "invoice" ? "invoice" : "quotation";

  return (
    <ActionForm action={saveDocument} submit={doc ? `Save ${noun}` : `Create ${noun}`} keep className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <input type="hidden" name="kind" value={kind} />
      {doc && <input type="hidden" name="id" value={doc.id} />}
      {from && <input type="hidden" name="quotation_id" value={from.id} />}
      <input type="hidden" name="items" value={JSON.stringify(rows.map((r) => ({ quantity: r.quantity, description: r.description, unit: r.unit, price: r.price, product_id: r.product_id })))} />

      <Field label="Client" className="sm:col-span-2">
        <select name="client_id" required value={client} onChange={(e) => { setClient(e.target.value); setWht(whtFor(e.target.value, tax)); }} className="field">
          <option value="">Choose a client</option>
          {clients.filter((c) => c.active || c.id === client).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label={kind === "invoice" ? "Invoice type" : "Tax type"}>
        <select name="tax_type" value={tax} className="field" onChange={(e) => {
          const next = e.target.value as TaxType;
          setTax(next);
          setTaxRate(String(taxTypes[next].rate));
          setWht(whtFor(client, next));
          if (!numberTyped) setNumber(suggest(next, issued));
        }}>
          {Object.entries(taxTypes).map(([value, x]) => <option key={value} value={value}>{x.label}</option>)}
        </select>
      </Field>
      <Field label="Number" hint={number ? undefined : `First one: type it, such as ${kind === "quotation" ? "1046-000-2026" : taxTypes[tax].example}. The next is filled in for you.`}>
        <input name="number" required maxLength={40} autoComplete="off" value={number} onChange={(e) => { setNumber(e.target.value); setNumberTyped(true); }} className="field" />
      </Field>
      <Field label="Date">
        <input name="issued_on" type="date" required value={issued} className="field" onChange={(e) => { setIssued(e.target.value); if (!numberTyped && e.target.value) setNumber(suggest(tax, e.target.value)); }} />
      </Field>
      {kind === "invoice" ? (
        <>
          <Field label="Submitted to client" name="submitted_on" type="date" defaultValue={doc?.submitted_on ?? ""} hint="Leave empty until you submit it." />
          <Field label="Payment due" name="due_on" type="date" defaultValue={doc?.due_on ?? ""} hint="Empty: worked out from the client's payment days." />
        </>
      ) : (
        <Field label="Valid until" name="valid_until" type="date" defaultValue={doc?.valid_until ?? addDays(date, 15)} />
      )}
      <Field label={kind === "invoice" ? "PO or quotation reference" : "Client's reference"} name="reference" defaultValue={doc?.reference ?? (from ? from.number : "")} />
      <Field label="Location" name="location" defaultValue={start?.location ?? ""} />

      <fieldset className="col-span-full min-w-0">
        <legend className="mb-3 font-display text-xl font-semibold">Items</legend>
        <ul className="grid gap-4">
          {rows.map((r, i) => (
            <li key={r.key} className="grid grid-cols-2 gap-3 border border-navy-line p-4 sm:grid-cols-[1fr_5.5rem_5.5rem_8rem_9rem_auto] sm:items-start">
              {(products.length > 0 || r.product_id) && (
                <Field label={kind === "invoice" ? "From stock (leaves stock when you save)" : "From stock"} className="col-span-full max-w-xl">
                  <select value={r.product_id ?? ""} className="field" onChange={(e) => {
                    const p = products.find((x) => x.id === e.target.value);
                    change(r.key, p ? { product_id: p.id, description: [p.name, [p.brand, p.part_number].filter(Boolean).join(" ")].filter((x, n) => x && !(n && p.name.includes(x))).join("\n"), unit: p.unit, ...(p.price !== null && { price: String(p.price) }) } : { product_id: undefined });
                  }}>
                    <option value="">Not from stock</option>
                    {products.filter((p) => p.active || p.id === r.product_id).map((p) => <option key={p.id} value={p.id}>{[p.name, p.part_number].filter(Boolean).join(", ")} ({money(p.on_hand)} {p.unit})</option>)}
                  </select>
                </Field>
              )}
              <Field label="Description" className="col-span-2 sm:col-span-1"><textarea rows={2} required maxLength={2000} value={r.description} onChange={(e) => change(r.key, { description: e.target.value })} className="field" /></Field>
              <Field label="Quantity"><input required inputMode="decimal" value={r.quantity} onChange={(e) => change(r.key, { quantity: e.target.value })} className="field" /></Field>
              <Field label="Unit"><input maxLength={20} value={r.unit} onChange={(e) => change(r.key, { unit: e.target.value })} className="field" /></Field>
              <Field label="Unit price"><input required inputMode="decimal" value={r.price} onChange={(e) => change(r.key, { price: e.target.value })} className="field" /></Field>
              <p className="sm:text-right"><span className="mb-1 block font-medium">With tax</span><span className="inline-block py-2.5 tabular-nums">{money(t.lines[i].total)}</span></p>
              {rows.length > 1 && <button type="button" onClick={() => setRows(rows.filter((x) => x.key !== r.key))} aria-label={`Remove item ${i + 1}`} className="link self-center text-left">Remove</button>}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setRows([...rows, { key: Math.max(...rows.map((r) => r.key)) + 1, quantity: "1", description: "", unit: rows.at(-1)!.unit, price: "" }])} className="btn btn-outline mt-4">Add item</button>
      </fieldset>

      {tax !== "none" && <Field label="Sales tax %"><input name="tax_rate" required inputMode="decimal" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="field" /></Field>}
      {kind === "invoice" && (
        <fieldset className="col-span-full grid gap-4 border border-navy-line p-4 sm:grid-cols-2">
          <legend className="px-2 font-semibold">Tax the client deducts before paying</legend>
          <p className="text-pale sm:col-span-2">Starts with what this client deducted on their last invoice of this type. Enter 0 if they pay in full.</p>
          <Field label="Income tax %" hint="Share of the invoice total."><input name="income_wht_rate" inputMode="decimal" value={wht[0]} onChange={(e) => setWht([e.target.value, wht[1]])} className="field" /></Field>
          {tax !== "none" && <Field label="Sales tax withheld %" hint="Share of the sales tax."><input name="sales_wht_rate" inputMode="decimal" value={wht[1]} onChange={(e) => setWht([wht[0], e.target.value])} className="field" /></Field>}
        </fieldset>
      )}
      <dl className="col-span-full grid max-w-md grid-cols-[1fr_auto] gap-x-8 gap-y-1.5 tabular-nums sm:ml-auto sm:w-96 [&_dd]:text-right">
        <dt>Value</dt><dd>{money(t.subtotal)}</dd>
        {tax !== "none" && <><dt>Sales tax</dt><dd>{money(t.tax)}</dd></>}
        <dt className="font-semibold">Total</dt><dd className="font-semibold">Rs {money(t.total)}</dd>
        {kind === "invoice" && t.total !== t.receivable && (
          <><dt className="text-pale">Tax deducted by client</dt><dd className="text-pale">−{money(t.total - t.receivable)}</dd><dt className="font-semibold text-mint">You should receive</dt><dd className="font-semibold text-mint">Rs {money(t.receivable)}</dd></>
        )}
      </dl>
      <Field label={kind === "quotation" ? "Terms and conditions (printed)" : "Terms (printed, optional)"} className="col-span-full"><textarea name="terms" rows={3} maxLength={4000} defaultValue={doc?.terms ?? ""} className="field" /></Field>
      <Field label="Private notes (not printed)" className="col-span-full"><textarea name="notes" rows={2} maxLength={2000} defaultValue={start?.notes ?? ""} className="field" /></Field>
    </ActionForm>
  );
}
