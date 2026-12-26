import type { Metadata } from "next";
import Link from "next/link";
import { DocumentTable } from "@/components/admin/document-tables";
import { Empty, PageTitle } from "@/components/admin/ui";
import { listQuotations } from "@/lib/crm/data";

export const metadata: Metadata = { title: "Quotations | GLTS admin" };

export default async function QuotationsPage() {
  const quotations = await listQuotations();
  return (
    <>
      <PageTitle title="Quotations"><Link href="/admin/quotations/new" className="btn btn-primary">New quotation</Link></PageTitle>
      {quotations.length ? <DocumentTable quotations={quotations} /> : <Empty>No quotations yet. Add a client first, then create one.</Empty>}
    </>
  );
}
