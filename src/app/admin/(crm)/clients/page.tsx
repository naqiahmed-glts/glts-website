import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageTitle, Table } from "@/components/admin/ui";
import { money } from "@/lib/crm/calc";
import { listClients, listInvoices } from "@/lib/crm/data";

export const metadata: Metadata = { title: "Clients | GLTS admin" };

export default async function ClientsPage() {
  const [clients, invoices] = await Promise.all([listClients(), listInvoices()]);
  const owed = new Map<string, number>();
  for (const i of invoices) owed.set(i.client_id, (owed.get(i.client_id) ?? 0) + i.balance);
  return (
    <>
      <PageTitle title="Clients"><Link href="/admin/clients/new" className="btn btn-primary">Add client</Link></PageTitle>
      {clients.length ? (
        <Table label="Clients" head={["Client", "Contact", "Phone", "N.T.N. #", ">To receive (Rs)"]}>
          {clients.map((c) => (
            <tr key={c.id}>
              <td><Link href={`/admin/clients/${c.id}`} className="link">{c.name}</Link>{!c.active && <span className="text-pale"> (hidden)</span>}</td>
              <td>{c.contact_person}</td><td className="whitespace-nowrap">{c.phone}</td><td>{c.ntn}</td><td className="num">{money(owed.get(c.id) ?? 0)}</td>
            </tr>
          ))}
        </Table>
      ) : <Empty>No clients yet. Add your first client, then create quotations and invoices for them.</Empty>}
    </>
  );
}
