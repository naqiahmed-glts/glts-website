import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { recordLoan } from "@/app/admin/crm-actions";
import { ActionForm } from "@/components/admin/form";
import { StaffForm } from "@/components/admin/staff-form";
import { AccountField, Empty, Field, Figures, PageTitle, Panel, Table } from "@/components/admin/ui";
import { money, showDate, showMonth, today } from "@/lib/crm/calc";
import { getEmployee, listAccounts, listPayroll, listTransactions } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "Staff | GLTS admin" };

export default async function PersonPage({ params }: PageProps<"/admin/staff/[id]">) {
  const { id } = await params;
  const person = isId(id) ? await getEmployee(id) : null;
  if (!person) notFound();
  const [accounts, payroll, entries] = await Promise.all([listAccounts(), listPayroll({ employee: id }), listTransactions({ employee: id })]);
  return (
    <>
      <PageTitle title={person.name} text={person.job_title} />
      <Figures items={[{ label: "Loan owed", value: `Rs ${money(person.loan_balance)}` }, { label: "Salary still to pay", value: `Rs ${money(payroll.reduce((s, p) => s + p.balance, 0))}` }]} />
      <div className="mt-8 grid items-start gap-6 xl:grid-cols-2">
        <Panel title="Loan">
          <ActionForm action={recordLoan} submit="Record" className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="employee_id" value={id} />
            <Field label="Type"><select name="loan" className="field"><option value="given">Loan given</option><option value="repaid">Repaid to GLTS</option></select></Field>
            <Field label="Amount (Rs)" name="amount" inputMode="decimal" required />
            <AccountField accounts={accounts} />
            <Field label="Date" name="happened_on" type="date" required defaultValue={today()} />
            <Field label="Note (optional)" name="note" className="sm:col-span-2" hint="To take a loan out of a salary, use Loan deduction on the salary sheet instead." />
          </ActionForm>
        </Panel>
        <Panel title="Details"><StaffForm person={person} /></Panel>
      </div>
      <h2 className="mt-10 mb-4 text-2xl">Salary by month</h2>
      {payroll.length ? <Table label="Salary by month" head={["Month", ">Salary", ">Loan deducted", ">Paid", ">Remaining"]}>{payroll.map((p) => <tr key={p.id}><td><Link className="link" href={`/admin/salaries?month=${p.month.slice(0, 7)}`}>{showMonth(p.month)}</Link></td><td className="num">{money(p.net)}</td><td className="num">{money(p.loan_deduction)}</td><td className="num">{money(p.paid)}</td><td className="num">{money(p.balance)}</td></tr>)}</Table> : <Empty>No salaries yet.</Empty>}
      <h2 className="mt-10 mb-4 text-2xl">Payments and loans</h2>
      {entries.length ? <Table label="Payments and loans" head={["Date", "Description", ">To them", ">From them"]}>{entries.map((e) => <tr key={e.id}><td className="whitespace-nowrap">{showDate(e.happened_on)}</td><td><Link className="link" href={`/admin/cash-flow/${e.id}`}>{e.description}</Link></td><td className="num">{e.direction === "out" && money(e.amount)}</td><td className="num">{e.direction === "in" && money(e.amount)}</td></tr>)}</Table> : <Empty>Nothing recorded yet.</Empty>}
    </>
  );
}
