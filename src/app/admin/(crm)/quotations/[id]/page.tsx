import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setQuotationStatus } from "@/app/admin/crm-actions";
import { DocumentPaper } from "@/components/admin/document-paper";
import { ActionForm } from "@/components/admin/form";
import { Field, PageTitle, Panel } from "@/components/admin/ui";
import { quotationStatuses } from "@/lib/crm/calc";
import { getDocument, invoicesFromQuotation } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "Quotation | GLTS admin" };

export default async function QuotationPage({ params }: PageProps<"/admin/quotations/[id]">) {
  const { id } = await params;
  const q = isId(id) ? await getDocument(id) : null;
  if (q?.kind !== "quotation") notFound();
  const invoices = await invoicesFromQuotation(id);
  return (
    <>
      <PageTitle title={`Quotation ${q.number}`} text={q.buyer.name}>
        <Link href={`/admin/invoices/new?quotation=${id}`} className="btn btn-primary">Create invoice from this</Link>
        <Link href={`/admin/print/${id}`} className="btn btn-outline">Print or PDF</Link>
        <Link href={`/admin/quotations/${id}/edit`} className="btn btn-outline">Edit</Link>
      </PageTitle>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
        <DocumentPaper doc={q} />
        <Panel title="Status">
          <ActionForm action={setQuotationStatus} submit="Save status" look="btn-outline" keep className="grid gap-4">
            <input type="hidden" name="id" value={id} />
            <Field label="Quotation is"><select key={q.status} name="status" defaultValue={q.status} className="field">{Object.entries(quotationStatuses).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
          </ActionForm>
          {invoices.length > 0 && <p className="mt-5">Invoiced as {invoices.map((i, n) => <span key={i.id}>{n > 0 && ", "}<Link className="link" href={`/admin/invoices/${i.id}`}>{i.number}</Link></span>)}</p>}
          {q.notes && <p className="mt-5 whitespace-pre-wrap text-pale">{q.notes}</p>}
        </Panel>
      </div>
    </>
  );
}
