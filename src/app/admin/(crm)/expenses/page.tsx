import type { Metadata } from "next";
import Link from "next/link";
import { saveEntry } from "@/app/admin/crm-actions";
import { EntryFields } from "@/components/admin/entry-fields";
import { ActionForm } from "@/components/admin/form";
import { Empty, MonthNav, PageTitle, Panel, Table } from "@/components/admin/ui";
import { addMonths, isMonth, money, showDate, showMonth, today } from "@/lib/crm/calc";
import { listAccounts, listClients, listTransactions } from "@/lib/crm/data";

export const metadata: Metadata = { title: "Expenses | GLTS admin" };

export default async function ExpensesPage({ searchParams }: PageProps<"/admin/expenses">) {
  const { month: asked } = await searchParams;
  const month = typeof asked === "string" && isMonth(asked) ? asked : today().slice(0, 7);
  const [entries, accounts, clients] = await Promise.all([listTransactions({ from: `${month}-01`, before: `${addMonths(month, 1)}-01` }), listAccounts(), listClients()]);
  // A loan is money the person still owes, so it is not an expense.
  const spent = entries.filter((e) => e.direction === "out" && e.kind !== "loan_given");
  const total = spent.reduce((s, e) => s + e.amount, 0);
  const groups = new Map<string, typeof spent>();
  for (const e of spent) groups.set(e.category, [...(groups.get(e.category) ?? []), e]);
  const sorted = [...groups].map(([category, list]) => ({ category, list, sum: list.reduce((s, e) => s + e.amount, 0) })).sort((a, b) => b.sum - a.sum);
  return (
    <>
      <PageTitle title="Expenses" text={`Rs ${money(total)} in ${showMonth(month)}. Transfers and staff loans are not counted.`}><MonthNav month={month} path="/admin/expenses" /></PageTitle>
      <Panel title="Add an expense" className="mb-8"><ActionForm action={saveEntry} submit="Add expense" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><EntryFields accounts={accounts} clients={clients} date={month === today().slice(0, 7) ? today() : `${month}-01`} /></ActionForm></Panel>
      {sorted.length ? (
        <Table label="Expenses by category" head={["Category", "Date", "Description", ">Amount (Rs)"]} foot={<tr><td colSpan={3}>Total</td><td className="num">{money(total)}</td></tr>}>
          {sorted.flatMap((g) => [
            <tr key={g.category} className="bg-navy font-semibold"><td colSpan={3}>{g.category} ({Math.round((g.sum / total) * 100)}%)</td><td className="num">{money(g.sum)}</td></tr>,
            ...g.list.map((e) => <tr key={e.id}><td /><td className="whitespace-nowrap">{showDate(e.happened_on)}</td><td><Link href={`/admin/cash-flow/${e.id}`} className="link">{e.description}</Link></td><td className="num">{money(e.amount)}</td></tr>),
          ])}
        </Table>
      ) : <Empty>No expenses this month.</Empty>}
    </>
  );
}
