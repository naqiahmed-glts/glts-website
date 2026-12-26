import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentEditor } from "@/components/admin/document-editor";
import { PageTitle } from "@/components/admin/ui";
import { today } from "@/lib/crm/calc";
import { getDocument, lastNumbers, listClients, listProducts } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "Edit invoice | GLTS admin" };

export default async function EditInvoicePage({ params }: PageProps<"/admin/invoices/[id]/edit">) {
  const { id } = await params;
  const doc = isId(id) ? await getDocument(id) : null;
  if (doc?.kind !== "invoice" || doc.status === "cancelled") notFound();
  const [clients, last, products] = await Promise.all([listClients(), lastNumbers(), listProducts()]);
  return <><PageTitle title={`Edit invoice ${doc.number}`} /><DocumentEditor kind="invoice" clients={clients} last={last} products={products ?? []} date={today()} doc={doc} /></>;
}
