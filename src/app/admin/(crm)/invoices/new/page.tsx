import type { Metadata } from "next";
import { DocumentEditor } from "@/components/admin/document-editor";
import { PageTitle } from "@/components/admin/ui";
import { today } from "@/lib/crm/calc";
import { getDocument, lastNumbers, listClients, listProducts } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "New invoice | GLTS admin" };

export default async function NewInvoicePage({ searchParams }: PageProps<"/admin/invoices/new">) {
  const [{ client, quotation }, clients, last, products] = await Promise.all([searchParams, listClients(), lastNumbers(), listProducts()]);
  const source = isId(quotation) ? await getDocument(quotation) : null;
  const from = source?.kind === "quotation" ? source : undefined;
  return <><PageTitle title="New invoice" text={from && `From quotation ${from.number}`} /><DocumentEditor kind="invoice" clients={clients} last={last} products={products ?? []} date={today()} from={from} clientId={isId(client) ? client : ""} /></>;
}
