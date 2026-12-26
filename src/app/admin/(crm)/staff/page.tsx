import type { Metadata } from "next";
import Link from "next/link";
import { StaffForm } from "@/components/admin/staff-form";
import { Empty, PageTitle, Panel, Table } from "@/components/admin/ui";
import { money } from "@/lib/crm/calc";
import { listEmployees } from "@/lib/crm/data";

export const metadata: Metadata = { title: "Staff and loans | GLTS admin" };

export default async function StaffPage() {
  const staff = await listEmployees();
  return (
    <>
      <PageTitle title="Staff and loans" text="Also add people outside the company here if GLTS lends them money." />
      {staff.length ? (
        <Table label="Staff" head={["Name", "Job title", ">Salary", ">Allowance", ">Loan owed"]} foot={<tr><td colSpan={2}>Total, working here</td><td className="num">{money(staff.filter((e) => e.active).reduce((s, e) => s + e.salary, 0))}</td><td className="num">{money(staff.filter((e) => e.active).reduce((s, e) => s + e.allowance, 0))}</td><td className="num">{money(staff.reduce((s, e) => s + e.loan_balance, 0))}</td></tr>}>
          {staff.map((e) => <tr key={e.id}><td><Link href={`/admin/staff/${e.id}`} className="link">{e.name}</Link>{!e.active && <span className="text-pale"> (left)</span>}</td><td>{e.job_title}</td><td className="num">{money(e.salary)}</td><td className="num">{money(e.allowance)}</td><td className="num">{money(e.loan_balance)}</td></tr>)}
        </Table>
      ) : <Empty>No staff yet.</Empty>}
      <Panel title="Add a person" className="mt-8 max-w-3xl"><StaffForm /></Panel>
    </>
  );
}
