"use client";

import { useState } from "react";
import { expenseCategories, incomeCategories } from "@/lib/crm/calc";
import type { Account, Transaction } from "@/lib/crm/data";
import { AccountField, Field } from "./ui";

export function EntryFields({ accounts, clients, entry, date, direction: first = "out", account }: {
  accounts: Account[]; clients: { id: string; name: string }[]; entry?: Transaction; date: string; direction?: string; account?: string;
}) {
  const [direction, setDirection] = useState(entry?.direction ?? first);
  return (
    <>
      {entry && <input type="hidden" name="id" value={entry.id} />}
      <Field label="Type">
        <select name="direction" value={direction} onChange={(e) => setDirection(e.target.value)} className="field">
          <option value="out">Money out</option><option value="in">Money in</option><option value="transfer">Transfer between accounts</option>
        </select>
      </Field>
      <Field label="Date" name="happened_on" type="date" required defaultValue={entry?.happened_on ?? date} />
      <Field label="Amount (Rs)" name="amount" inputMode="decimal" required defaultValue={entry?.amount} />
      <AccountField accounts={accounts} label={direction === "transfer" ? "From account" : "Account"} defaultValue={entry?.account_id ?? account} />
      {direction === "transfer" ? (
        <AccountField accounts={accounts} label="To account" name="to_account_id" defaultValue={entry?.to_account_id ?? ""} />
      ) : (
        <>
          <Field label="Category" hint="Pick one or type your own.">
            <input name="category" list="categories" required maxLength={60} autoComplete="off" defaultValue={entry?.category} className="field" />
            <datalist id="categories">{(direction === "in" ? incomeCategories : expenseCategories).map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="Client (optional)">
            <select name="client_id" defaultValue={entry?.client_id ?? ""} className="field">
              <option value="">None</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </>
      )}
      <Field label={direction === "transfer" ? "Description (optional)" : "Description"} name="description" required={direction !== "transfer"} maxLength={500} defaultValue={entry?.description} className="sm:col-span-2" />
    </>
  );
}
