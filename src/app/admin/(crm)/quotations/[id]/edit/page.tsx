import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentEditor } from "@/components/admin/document-editor";
import { PageTitle } from "@/components/admin/ui";
import { today } from "@/lib/crm/calc";
import { getDocument, lastNumbers, listClients, listProducts } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "Edit quotation | GLTS admin" };

export default async function EditQuotationPage({ params }: PageProps<"/admin/quotations/[id]/edit">) {
  const { id } = await params;
  const doc = isId(id) ? await getDocument(id) : null;
  if (doc?.kind !== "quotation" || doc.status === "cancelled") notFound();
  const [clients, last, products] = await Promise.all([listClients(), lastNumbers(), listProducts()]);
  return <><PageTitle title={`Edit quotation ${doc.number}`} /><DocumentEditor kind="quotation" clients={clients} last={last} products={products ?? []} date={today()} doc={doc} /></>;
}
