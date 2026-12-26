import type { Metadata } from "next";
import Link from "next/link";
import { Figures, PageTitle, Panel, Table } from "@/components/admin/ui";
import { addMonths, money, showDate, showMonth, today } from "@/lib/crm/calc";
import { isLow, listAccounts, listInvoices, listPayroll, listProducts, listTransactions } from "@/lib/crm/data";

export const metadata: Metadata = { title: "Overview | GLTS admin" };

export default async function OverviewPage() {
  const day = today();
  const month = day.slice(0, 7);
  const [accounts, invoices, entries, payroll, products] = await Promise.all([listAccounts(), listInvoices(), listTransactions({ from: `${month}-01`, before: `${addMonths(month, 1)}-01` }), listPayroll({}), listProducts()]);
  const sum = (list: number[]) => money(list.reduce((a, b) => a + b, 0));
  const open = invoices.filter((i) => i.balance > 0);
  const overdue = open.filter((i) => i.due_on && i.due_on < day).sort((a, b) => a.due_on!.localeCompare(b.due_on!));
  const low = (products ?? []).filter(isLow);
  return (
    <>
      <PageTitle title="Overview" text={showDate(day)}>
        <Link href="/admin/invoices/new" className="btn btn-primary">New invoice</Link>
        <Link href="/admin/quotations/new" className="btn btn-outline">New quotation</Link>
        <Link href="/admin/cash-flow" className="btn btn-outline">Add cash entry</Link>
      </PageTitle>
      <Figures items={[
        { label: "In all accounts", value: `Rs ${sum(accounts.map((a) => a.balance))}`, href: "/admin/accounts" },
        { label: "To receive from clients", value: `Rs ${sum(open.map((i) => i.balance))}`, note: `${open.length} unpaid, ${overdue.length} overdue`, href: "/admin/invoices" },
        { label: `Money in, ${showMonth(month)}`, value: `Rs ${sum(entries.filter((e) => e.direction === "in").map((e) => e.amount))}`, href: "/admin/cash-flow" },
        { label: `Money out, ${showMonth(month)}`, value: `Rs ${sum(entries.filter((e) => e.direction === "out").map((e) => e.amount))}`, note: `Salaries still to pay: Rs ${sum(payroll.map((p) => p.balance))}`, href: "/admin/expenses" },
      ]} />
      <div className="mt-8 grid items-start gap-6 xl:grid-cols-2">
        <Panel title="Account balances">
          <Table label="Account balances" head={["Account", ">Balance (Rs)"]}>
            {accounts.filter((a) => a.active || a.balance).map((a) => <tr key={a.id}><td><Link className="link" href={`/admin/cash-flow?account=${a.id}`}>{a.name}</Link></td><td className={`num ${a.balance < 0 ? "text-error" : ""}`}>{money(a.balance)}</td></tr>)}
          </Table>
        </Panel>
        <Panel title="Overdue invoices">
          {overdue.length ? (
            <Table label="Overdue invoices" head={["Invoice", "Client", "Due", ">Balance (Rs)"]}>
              {overdue.slice(0, 10).map((i) => <tr key={i.id}><td><Link className="link" href={`/admin/invoices/${i.id}`}>{i.number}</Link></td><td>{i.client_name}</td><td className="whitespace-nowrap">{showDate(i.due_on)}</td><td className="num">{money(i.balance)}</td></tr>)}
            </Table>
          ) : <p className="text-pale">Nothing is overdue.</p>}
        </Panel>
        {low.length > 0 && (
          <Panel title="Low stock">
            <Table label="Low stock" head={["Item", ">In stock", ">Reorder at"]}>
              {low.slice(0, 10).map((p) => <tr key={p.id}><td><Link className="link" href={`/admin/stock/${p.id}`}>{p.name}</Link></td><td className="num">{money(p.on_hand)} {p.unit}</td><td className="num">{money(p.reorder_at)}</td></tr>)}
            </Table>
          </Panel>
        )}
      </div>
    </>
  );
}
