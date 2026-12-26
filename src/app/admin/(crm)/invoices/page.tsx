import type { Metadata } from "next";
import Link from "next/link";
import { InvoiceTable } from "@/components/admin/document-tables";
import { Empty, PageTitle, Table } from "@/components/admin/ui";
import { money, today } from "@/lib/crm/calc";
import { listInvoices, type Invoice } from "@/lib/crm/data";

export const metadata: Metadata = { title: "Invoices | GLTS admin" };

const views: Record<string, { label: string; keep: (i: Invoice, day: string) => boolean }> = {
  unpaid: { label: "Unpaid", keep: (i) => i.balance > 0 },
  overdue: { label: "Overdue", keep: (i, day) => i.balance > 0 && Boolean(i.due_on && i.due_on < day) },
  received: { label: "Received", keep: (i) => i.status !== "cancelled" && i.balance <= 0 },
  all: { label: "All", keep: () => true },
};

export default async function InvoicesPage({ searchParams }: PageProps<"/admin/invoices">) {
  const [{ show }, invoices] = await Promise.all([searchParams, listInvoices()]);
  const view = typeof show === "string" && Object.hasOwn(views, show) ? show : "unpaid";
  const day = today();
  const byClient = new Map<string, { name: string; balance: number }>();
  for (const i of invoices) if (i.balance > 0) byClient.set(i.client_id, { name: i.client_name, balance: (byClient.get(i.client_id)?.balance ?? 0) + i.balance });
  const owed = [...byClient].sort((a, b) => b[1].balance - a[1].balance);
  const shown = invoices.filter((i) => views[view].keep(i, day));
  return (
    <>
      <PageTitle title="Invoices" text="The receivable ledger. Amounts are in rupees."><Link href="/admin/invoices/new" className="btn btn-primary">New invoice</Link></PageTitle>
      <nav aria-label="Filter invoices" className="mb-5 flex flex-wrap gap-2">
        {Object.entries(views).map(([key, v]) => <Link key={key} href={`/admin/invoices?show=${key}`} aria-current={key === view ? "page" : undefined} className={`btn ${key === view ? "btn-primary" : "btn-outline"}`}>{v.label} ({invoices.filter((i) => v.keep(i, day)).length})</Link>)}
      </nav>
      {shown.length ? <InvoiceTable invoices={shown} /> : <Empty>{invoices.length ? "No invoices here." : "No invoices yet. Add a client first, then create one."}</Empty>}
      {owed.length > 0 && (
        <div className="mt-10 max-w-xl">
          <h2 className="mb-4 text-2xl">To receive, by client</h2>
          <Table label="To receive, by client" head={["Client", ">Balance (Rs)"]} foot={<tr><td>Total</td><td className="num">{money(owed.reduce((a, [, c]) => a + c.balance, 0))}</td></tr>}>
            {owed.map(([id, c]) => <tr key={id}><td><Link href={`/admin/clients/${id}`} className="link">{c.name}</Link></td><td className="num">{money(c.balance)}</td></tr>)}
          </Table>
        </div>
      )}
    </>
  );
}
