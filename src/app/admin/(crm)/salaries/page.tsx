import type { Metadata } from "next";
import Link from "next/link";
import { createPayroll, paySalary, savePayroll } from "@/app/admin/crm-actions";
import { ActionForm } from "@/components/admin/form";
import { AccountField, Empty, Field, Figures, MonthNav, PageTitle } from "@/components/admin/ui";
import { isMonth, money, showDate, showMonth, today } from "@/lib/crm/calc";
import { listAccounts, listEmployees, listPayroll, listTransactions } from "@/lib/crm/data";

export const metadata: Metadata = { title: "Salaries | GLTS admin" };

export default async function SalariesPage({ searchParams }: PageProps<"/admin/salaries">) {
  const { month: asked } = await searchParams;
  const month = typeof asked === "string" && isMonth(asked) ? asked : today().slice(0, 7);
  const [sheet, staff, accounts] = await Promise.all([listPayroll({ month }), listEmployees(), listAccounts()]);
  const payments = sheet.length ? await listTransactions({ payroll: sheet.map((p) => p.id) }) : [];
  const missing = staff.filter((e) => e.active && e.salary > 0 && !sheet.some((p) => p.employee_id === e.id));
  const sum = (key: "net" | "paid" | "balance") => `Rs ${money(sheet.reduce((s, p) => s + p[key], 0))}`;
  return (
    <>
      <PageTitle title="Salaries" text={`Salary sheet for ${showMonth(month)}`}><MonthNav month={month} path="/admin/salaries" /></PageTitle>
      {missing.length > 0 && (
        <div className="mb-8 border border-navy-line bg-navy p-5">
          <p className="mb-4">{sheet.length ? `Not on this sheet yet: ${missing.map((e) => e.name).join(", ")}.` : `Create the sheet for ${missing.length} staff, using their monthly salary and allowance. You can change each one afterwards.`}</p>
          <ActionForm action={createPayroll} submit={sheet.length ? "Add them" : "Create salary sheet"}><input type="hidden" name="month" value={month} /></ActionForm>
        </div>
      )}
      {!staff.length && <Empty>Add your staff and their monthly salaries under <Link href="/admin/staff" className="link">Staff and loans</Link> first.</Empty>}
      {sheet.length > 0 && (
        <>
          <Figures items={[{ label: "To pay in total", value: sum("net") }, { label: "Paid", value: sum("paid") }, { label: "Remaining", value: sum("balance") }]} />
          <ul className="mt-8 border-t border-navy-line">
            {sheet.map((p) => {
              const owed = (staff.find((e) => e.id === p.employee_id)?.loan_balance ?? 0) + p.loan_deduction;
              return (
                <li key={p.id} className="border-b border-navy-line">
                  <details>
                    <summary className="grid gap-x-6 gap-y-1 py-4 tabular-nums hover:text-mint sm:grid-cols-[1.5fr_1fr_1fr_1fr]">
                      <span className="font-semibold">{p.employee_name}</span><span>Salary: {money(p.net)}</span><span>Paid: {money(p.paid)}</span><span className={p.balance > 0 ? "text-error" : "text-mint"}>{p.balance > 0 ? `Remaining: ${money(p.balance)}` : "Fully paid"}</span>
                    </summary>
                    <div className="grid gap-8 pt-2 pb-8 lg:grid-cols-2">
                      <section>
                        <h2 className="mb-4 text-lg">Pay</h2>
                        {p.balance > 0 && (
                          <ActionForm action={paySalary} submit="Record payment" className="grid gap-4 sm:grid-cols-2">
                            <input type="hidden" name="id" value={p.id} />
                            <Field label="Amount (Rs)" name="amount" inputMode="decimal" required defaultValue={p.balance} hint="Pay part of it if you like." />
                            <AccountField accounts={accounts} label="Pay from" />
                            <Field label="Date" name="happened_on" type="date" required defaultValue={today()} />
                          </ActionForm>
                        )}
                        <ul className="mt-4">{payments.filter((t) => t.payroll_id === p.id).map((t) => <li key={t.id} className="py-1 tabular-nums"><Link className="link" href={`/admin/cash-flow/${t.id}`}>{showDate(t.happened_on)}: Rs {money(t.amount)}</Link> <span className="text-pale">{accounts.find((a) => a.id === t.account_id)?.name}</span></li>)}</ul>
                      </section>
                      <section>
                        <h2 className="mb-4 text-lg">Salary for {showMonth(month)}</h2>
                        <ActionForm action={savePayroll} submit="Save salary" look="btn-outline" keep className="grid gap-4 sm:grid-cols-2">
                          <input type="hidden" name="id" value={p.id} />
                          <Field label="Salary" name="salary" inputMode="decimal" defaultValue={p.salary} />
                          <Field label="Allowance" name="allowance" inputMode="decimal" defaultValue={p.allowance} />
                          <Field label="Bonus or overtime" name="bonus" inputMode="decimal" defaultValue={p.bonus} />
                          <Field label="Loan deduction" name="loan_deduction" inputMode="decimal" defaultValue={p.loan_deduction} hint={owed > 0 ? `Owes Rs ${money(owed)}` : "No loan"} />
                          <Field label="Other deductions" name="other_deduction" inputMode="decimal" defaultValue={p.other_deduction} />
                          <Field label="Notes" name="notes" maxLength={500} defaultValue={p.notes ?? ""} />
                        </ActionForm>
                      </section>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
