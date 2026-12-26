import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientForm } from "@/components/admin/client-form";
import { DocumentTable, InvoiceTable } from "@/components/admin/document-tables";
import { Empty, Figures, PageTitle, Panel, Table } from "@/components/admin/ui";
import { money, showDate } from "@/lib/crm/calc";
import { getClient, listInvoices, listQuotations, listTransactions } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "Client | GLTS admin" };

export default async function ClientPage({ params }: PageProps<"/admin/clients/[id]">) {
  const { id } = await params;
  const client = isId(id) ? await getClient(id) : null;
  if (!client) notFound();
  const [invoices, quotations, entries] = await Promise.all([listInvoices(id), listQuotations(id), listTransactions({ client: id })]);
  const live = invoices.filter((i) => i.status !== "cancelled");
  const sum = (key: "receivable" | "paid" | "balance") => money(live.reduce((a, i) => a + i[key], 0));
  return (
    <>
      <PageTitle title={client.name} text={[client.contact_person, client.phone, client.email].filter(Boolean).join(", ")}>
        <Link href={`/admin/invoices/new?client=${id}`} className="btn btn-primary">New invoice</Link>
        <Link href={`/admin/quotations/new?client=${id}`} className="btn btn-outline">New quotation</Link>
      </PageTitle>
      <Figures items={[{ label: "Invoiced, after deductions", value: `Rs ${sum("receivable")}` }, { label: "Paid", value: `Rs ${sum("paid")}` }, { label: "To receive", value: `Rs ${sum("balance")}` }]} />
      <h2 className="mt-10 mb-4 text-2xl">Invoices</h2>
      {invoices.length ? <InvoiceTable invoices={invoices} /> : <Empty>No invoices yet.</Empty>}
      <h2 className="mt-10 mb-4 text-2xl">Quotations</h2>
      {quotations.length ? <DocumentTable quotations={quotations} /> : <Empty>No quotations yet.</Empty>}
      <h2 className="mt-10 mb-4 text-2xl">Payments and other entries</h2>
      {entries.length ? (
        <Table label="Payments and other entries" head={["Date", "Description", ">In (Rs)", ">Out (Rs)"]}>
          {entries.map((e) => <tr key={e.id}><td className="whitespace-nowrap">{showDate(e.happened_on)}</td><td>{e.description}</td><td className="num">{e.direction === "in" && money(e.amount)}</td><td className="num">{e.direction === "out" && money(e.amount)}</td></tr>)}
        </Table>
      ) : <Empty>No payments yet.</Empty>}
      <Panel title="Client details" className="mt-10 max-w-3xl"><ClientForm client={client} /></Panel>
    </>
  );
}
