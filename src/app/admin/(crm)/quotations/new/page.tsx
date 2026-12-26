import type { Metadata } from "next";
import { DocumentEditor } from "@/components/admin/document-editor";
import { PageTitle } from "@/components/admin/ui";
import { today } from "@/lib/crm/calc";
import { lastNumbers, listClients } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "New quotation | GLTS admin" };

export default async function NewQuotationPage({ searchParams }: PageProps<"/admin/quotations/new">) {
  const [{ client }, clients, last] = await Promise.all([searchParams, listClients(), lastNumbers()]);
  return <><PageTitle title="New quotation" /><DocumentEditor kind="quotation" clients={clients} last={last} date={today()} clientId={isId(client) ? client : ""} /></>;
}
