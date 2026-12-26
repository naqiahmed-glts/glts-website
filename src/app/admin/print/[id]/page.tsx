import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocumentPaper } from "@/components/admin/document-paper";
import { PrintButton } from "@/components/admin/print-button";
import { getDocument } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

/** The title becomes the suggested PDF file name. */
export async function generateMetadata({ params }: PageProps<"/admin/print/[id]">): Promise<Metadata> {
  const { id } = await params;
  const d = isId(id) ? await getDocument(id) : null;
  return { title: d ? `${d.kind === "invoice" ? "Invoice" : "Quotation"} ${d.number}` : "Not found" };
}

export default async function PrintPage({ params, searchParams }: PageProps<"/admin/print/[id]">) {
  const [{ id }, { letterhead }] = await Promise.all([params, searchParams]);
  const d = isId(id) ? await getDocument(id) : null;
  if (!d) notFound();
  const blank = letterhead === "1";
  return (
    <main id="main" tabIndex={-1} className="admin mx-auto w-full max-w-4xl p-4 outline-none md:p-8 print:max-w-none print:p-0">
      <h1 className="sr-only">{d.kind} {d.number}</h1>
      <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
        <PrintButton />
        <Link href={`/admin/print/${id}${blank ? "" : "?letterhead=1"}`} className="btn btn-outline">{blank ? "Show GLTS heading" : "Leave space for letterhead"}</Link>
        <Link href={`/admin/${d.kind}s/${id}`} className="btn btn-outline">Back</Link>
      </div>
      <DocumentPaper doc={d} letterhead={blank} />
    </main>
  );
}
