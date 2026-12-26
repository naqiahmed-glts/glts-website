import Link from "next/link";
import { money, quotationStatuses, showDate, taxTypes, today } from "@/lib/crm/calc";
import type { Doc, Invoice } from "@/lib/crm/data";
import { Table } from "./ui";

export function invoiceStatus(i: Invoice): { text: string; tone: string } {
  if (i.status === "cancelled") return { text: "Cancelled", tone: "text-pale" };
  if (i.balance <= 0) return { text: "Received", tone: "text-mint" };
  if (i.due_on && i.due_on < today()) return { text: i.paid ? "Overdue, part paid" : "Overdue", tone: "text-error" };
  return { text: i.paid ? "Partially received" : "Pending", tone: "" };
}

const total = (list: Invoice[], key: "subtotal" | "receivable" | "paid" | "balance") => money(list.filter((i) => i.status !== "cancelled").reduce((a, i) => a + i[key], 0));

/** The receivable ledger, in the same order of columns as the old sheet. */
export function InvoiceTable({ invoices }: { invoices: Invoice[] }) {
  return (
    <Table label="Invoices" head={["Invoice", "Client", "Description", "Submitted", "Due", ">Value", ">Receivable", ">Paid", ">Balance"]}
      foot={<tr><td colSpan={5}>Total</td><td className="num">{total(invoices, "subtotal")}</td><td className="num">{total(invoices, "receivable")}</td><td className="num">{total(invoices, "paid")}</td><td className="num">{total(invoices, "balance")}</td></tr>}>
      {invoices.map((i) => {
        const s = invoiceStatus(i);
        return (
          <tr key={i.id}>
            <td className="whitespace-nowrap"><Link href={`/admin/invoices/${i.id}`} className="link">{i.number}</Link></td>
            <td className="min-w-36">{i.client_name}</td><td className="min-w-48">{i.items[0].description.slice(0, 80)}{i.items.length > 1 && ` + ${i.items.length - 1} more`}</td>
            <td className="whitespace-nowrap">{showDate(i.submitted_on)}</td><td className="whitespace-nowrap">{showDate(i.due_on)}<span className={`block font-semibold ${s.tone}`}>{s.text}</span></td>
            <td className="num">{money(i.subtotal)}<span className="block text-pale">{taxTypes[i.tax_type].short}{i.tax_type !== "none" && ` ${i.tax_rate}%`}</span></td>
            <td className="num">{money(i.receivable)}</td><td className="num">{money(i.paid)}</td><td className="num">{money(i.balance)}</td>
          </tr>
        );
      })}
    </Table>
  );
}

export function DocumentTable({ quotations }: { quotations: Doc[] }) {
  return (
    <Table label="Quotations" head={["Quotation", "Client", "Description", "Date", "Valid until", ">Total (Rs)", "Status"]}>
      {quotations.map((q) => (
        <tr key={q.id}>
          <td className="whitespace-nowrap"><Link href={`/admin/quotations/${q.id}`} className="link">{q.number}</Link></td>
          <td>{q.buyer.name}</td><td>{q.items[0].description.slice(0, 80)}{q.items.length > 1 && ` + ${q.items.length - 1} more`}</td>
          <td className="whitespace-nowrap">{showDate(q.issued_on)}</td><td className="whitespace-nowrap">{showDate(q.valid_until)}</td><td className="num">{money(q.total)}</td>
          <td>{quotationStatuses[q.status as keyof typeof quotationStatuses]}</td>
        </tr>
      ))}
    </Table>
  );
}
