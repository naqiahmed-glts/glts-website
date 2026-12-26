import type { Metadata } from "next";
import Link from "next/link";
import { saveAccount } from "@/app/admin/crm-actions";
import { ActionForm } from "@/components/admin/form";
import { ActiveField, Field, PageTitle, Panel } from "@/components/admin/ui";
import { money } from "@/lib/crm/calc";
import { listAccounts, type Account } from "@/lib/crm/data";

export const metadata: Metadata = { title: "Accounts | GLTS admin" };

function AccountForm({ account: a }: { account?: Account }) {
  return (
    <ActionForm action={saveAccount} submit={a ? "Save account" : "Add account"} keep={Boolean(a)} look={a ? "btn-outline" : "btn-primary"} className="grid gap-4 sm:grid-cols-2">
      {a && <input type="hidden" name="id" value={a.id} />}
      <Field label="Name" name="name" required maxLength={80} defaultValue={a?.name} />
      <Field label="Type"><select name="type" defaultValue={a?.type ?? "bank"} className="field"><option value="bank">Bank account</option><option value="cash">Cash</option></select></Field>
      <Field label="Opening balance (Rs)" name="opening_balance" inputMode="decimal" defaultValue={a?.opening_balance ?? ""} hint="What it held before the first entry in this CRM." />
      {a && <ActiveField active={a.active} yes="In use" no="Closed" />}
    </ActionForm>
  );
}

export default async function AccountsPage() {
  const accounts = await listAccounts();
  return (
    <>
      <PageTitle title="Accounts" text={`Rs ${money(accounts.reduce((s, a) => s + a.balance, 0))} in total`} />
      <ul className="border-t border-navy-line">
        {accounts.map((a) => (
          <li key={a.id} className="border-b border-navy-line py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6"><h2 className="text-xl"><Link href={`/admin/cash-flow?account=${a.id}`} className="hover:text-mint">{a.name}{!a.active && " (closed)"}</Link></h2><p className={`text-xl font-semibold tabular-nums ${a.balance < 0 ? "text-error" : ""}`}>Rs {money(a.balance)}</p></div>
            <details className="mt-1"><summary className="link inline-block">Edit<span className="sr-only"> {a.name}</span></summary><div className="max-w-3xl py-4"><AccountForm account={a} /></div></details>
          </li>
        ))}
      </ul>
      <Panel title="Add an account" className="mt-8 max-w-3xl"><AccountForm /></Panel>
    </>
  );
}
