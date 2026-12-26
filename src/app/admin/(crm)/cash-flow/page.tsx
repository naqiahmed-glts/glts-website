import type { Metadata } from "next";
import Link from "next/link";
import { saveEntry } from "@/app/admin/crm-actions";
import { EntryFields } from "@/components/admin/entry-fields";
import { ActionForm } from "@/components/admin/form";
import { Figures, MonthNav, PageTitle, Panel, Table } from "@/components/admin/ui";
import { addMonths, isMonth, money, showDate, today } from "@/lib/crm/calc";
import { listAccounts, listClients, listTransactions } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "Cash flow | GLTS admin" };

export default async function CashFlowPage({ searchParams }: PageProps<"/admin/cash-flow">) {
  const query = await searchParams;
  const month = typeof query.month === "string" && isMonth(query.month) ? query.month : today().slice(0, 7);
  const account = isId(query.account) ? query.account : undefined;
  const [start, end] = [`${month}-01`, `${addMonths(month, 1)}-01`];
  const [before, after, entries, clients] = await Promise.all([listAccounts(start), listAccounts(end), listTransactions({ from: start, before: end, account }), listClients()]);
  const name = new Map(before.map((a) => [a.id, a.name]));
  const chosen = (list: typeof before) => list.filter((a) => !account || a.id === account).reduce((s, a) => s + a.balance, 0);

  // Across all accounts a transfer changes nothing; for one account it is money in or out.
  const opening = chosen(before);
  const rows: { e: (typeof entries)[number]; into: number; out: number; balance: number }[] = [];
  for (const e of entries) {
    const into = e.direction === "in" || (e.direction === "transfer" && account === e.to_account_id) ? e.amount : 0;
    const out = e.direction === "out" || (e.direction === "transfer" && account === e.account_id) ? e.amount : 0;
    rows.push({ e, into, out, balance: Number(((rows.at(-1)?.balance ?? opening) + into - out).toFixed(2)) });
  }
  const sum = (key: "into" | "out") => rows.reduce((s, r) => s + r[key], 0);
  const suffix = account ? `&account=${account}` : "";
  return (
    <>
      <PageTitle title="Cash flow" text={account ? name.get(account) : "All accounts"}><MonthNav month={month} path="/admin/cash-flow" extra={suffix} /></PageTitle>
      <nav aria-label="Filter by account" className="mb-5 flex flex-wrap gap-2">
        <Link href={`/admin/cash-flow?month=${month}`} aria-current={account ? undefined : "page"} className={`btn ${account ? "btn-outline" : "btn-primary"}`}>All accounts</Link>
        {before.filter((a) => a.active || a.id === account).map((a) => <Link key={a.id} href={`/admin/cash-flow?month=${month}&account=${a.id}`} aria-current={a.id === account ? "page" : undefined} className={`btn ${a.id === account ? "btn-primary" : "btn-outline"}`}>{a.name}</Link>)}
      </nav>
      <Figures items={[{ label: "Opening balance", value: `Rs ${money(opening)}` }, { label: "Received", value: `Rs ${money(sum("into"))}` }, { label: "Paid", value: `Rs ${money(sum("out"))}` }, { label: "Closing balance", value: `Rs ${money(chosen(after))}` }]} />
      <Panel title="Add an entry" className="my-8">
        <p className="mb-5 text-pale">Record client payments on the <Link href="/admin/invoices" className="link">invoice</Link>, and salaries and loans under <Link href="/admin/salaries" className="link">Salaries</Link> and <Link href="/admin/staff" className="link">Staff</Link>. They appear here by themselves.</p>
        <ActionForm action={saveEntry} submit="Add entry" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><EntryFields accounts={before} clients={clients} date={month === today().slice(0, 7) ? today() : start} account={account} /></ActionForm>
      </Panel>
      <Table label="Cash flow" head={["Date", "Particular", "Category", "Account", ">Received", ">Paid", ">Balance", "Action"]} foot={<tr><td colSpan={4}>Total</td><td className="num">{money(sum("into"))}</td><td className="num">{money(sum("out"))}</td><td className="num">{money(chosen(after))}</td><td /></tr>}>
        <tr><td className="whitespace-nowrap">{showDate(start)}</td><td colSpan={5}>Opening balance</td><td className="num">{money(opening)}</td><td /></tr>
        {rows.map(({ e, into, out, balance }) => (
          <tr key={e.id}>
            <td className="whitespace-nowrap">{showDate(e.happened_on)}</td>
            <td className="min-w-56">{e.description}{e.direction === "transfer" && !account && <span className="text-pale"> (Rs {money(e.amount)})</span>}</td>
            <td>{e.category}</td><td>{name.get(e.account_id)}{e.to_account_id && ` to ${name.get(e.to_account_id)}`}</td>
            <td className="num text-mint">{into > 0 && money(into)}</td><td className="num text-error">{out > 0 && money(out)}</td><td className="num">{money(balance)}</td>
            <td><Link href={`/admin/cash-flow/${e.id}`} className="link">Change<span className="sr-only"> {e.description}</span></Link></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
