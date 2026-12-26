import type { Metadata } from "next";
import Link from "next/link";
import { saveEntry, voidEntry } from "@/app/admin/crm-actions";
import { EntryFields } from "@/components/admin/entry-fields";
import { ActionForm } from "@/components/admin/form";
import { PageTitle, Panel } from "@/components/admin/ui";
import { money, showDate, today } from "@/lib/crm/calc";
import { getTransaction, listAccounts, listClients } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "Cash entry | GLTS admin" };

export default async function EntryPage({ params }: PageProps<"/admin/cash-flow/[id]">) {
  const { id } = await params;
  const [entry, accounts, clients] = await Promise.all([isId(id) ? getTransaction(id) : null, listAccounts(), listClients()]);
  if (!entry) return <><PageTitle title="Entry removed" text="This entry is not in the accounts." /><Link href="/admin/cash-flow" className="btn btn-outline">Back to cash flow</Link></>;
  const editable = entry.kind === "general" || entry.kind === "transfer";
  return (
    <div className="max-w-4xl">
      <PageTitle title="Cash entry" text={`${showDate(entry.happened_on)}: ${entry.description}, Rs ${money(entry.amount)}`}><Link href={`/admin/cash-flow?month=${entry.happened_on.slice(0, 7)}`} className="btn btn-outline">Back</Link></PageTitle>
      {editable ? (
        <Panel title="Edit"><ActionForm action={saveEntry} submit="Save entry" keep className="grid gap-4 sm:grid-cols-2"><EntryFields accounts={accounts} clients={clients} entry={entry} date={today()} /></ActionForm></Panel>
      ) : <p className="mb-6">This entry belongs to {entry.document_id ? <Link className="link" href={`/admin/invoices/${entry.document_id}`}>an invoice</Link> : "a salary or loan"}. To correct it, remove it here and record it again.</p>}
      <Panel title="Remove" className="mt-6">
        <p className="mb-4 text-pale">The entry stops counting in every balance. The database keeps a record of it.</p>
        <ActionForm action={voidEntry} submit="Remove entry" look="btn-outline" confirm="Remove this entry from the accounts?"><input type="hidden" name="id" value={id} /></ActionForm>
      </Panel>
    </div>
  );
}
