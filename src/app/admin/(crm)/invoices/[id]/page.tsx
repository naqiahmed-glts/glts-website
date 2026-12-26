import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelInvoice, recordPayment, submitInvoice, voidEntry, writeOff } from "@/app/admin/crm-actions";
import { DocumentPaper } from "@/components/admin/document-paper";
import { invoiceStatus } from "@/components/admin/document-tables";
import { ActionForm } from "@/components/admin/form";
import { AccountField, Field, PageTitle, Panel } from "@/components/admin/ui";
import { money, showDate, today } from "@/lib/crm/calc";
import { getInvoice, listAccounts, listTransactions } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "Invoice | GLTS admin" };

export default async function InvoicePage({ params }: PageProps<"/admin/invoices/[id]">) {
  const { id } = await params;
  const i = isId(id) ? await getInvoice(id) : null;
  if (!i) notFound();
  const [accounts, payments] = await Promise.all([listAccounts(), listTransactions({ document: id })]);
  const status = invoiceStatus(i);
  const open = i.status !== "cancelled";
  return (
    <>
      <PageTitle title={`Invoice ${i.number}`} text={<><Link href={`/admin/clients/${i.client_id}`} className="link">{i.client_name}</Link>, <span className={status.tone}>{status.text}</span></>}>
        <Link href={`/admin/print/${id}`} className="btn btn-outline">Print or PDF</Link>
        {open && <Link href={`/admin/invoices/${id}/edit`} className="btn btn-outline">Edit</Link>}
      </PageTitle>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
        <DocumentPaper doc={i} />
        <div className="grid gap-6">
          <Panel title="Payment">
            <dl className="mb-6 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 tabular-nums [&_dd]:text-right">
              <dt>Invoice total</dt><dd>{money(i.total)}</dd>
              {i.income_wht > 0 && <><dt className="text-pale">Income tax deducted ({i.income_wht_rate}%)</dt><dd className="text-pale">−{money(i.income_wht)}</dd></>}
              {i.sales_wht > 0 && <><dt className="text-pale">Sales tax deducted ({i.sales_wht_rate}% of tax)</dt><dd className="text-pale">−{money(i.sales_wht)}</dd></>}
              {i.adjustment !== 0 && <><dt className="text-pale">Written off</dt><dd className="text-pale">−{money(i.adjustment)}</dd></>}
              <dt>Receivable</dt><dd>{money(i.receivable)}</dd>
              <dt>Paid</dt><dd>{money(i.paid)}</dd>
              <dt className="font-semibold">Balance</dt><dd className="font-semibold">Rs {money(i.balance)}</dd>
            </dl>
            {open && i.balance > 0 && (
              <ActionForm action={recordPayment} submit="Record payment" className="grid gap-4">
                <input type="hidden" name="id" value={id} />
                <Field label="Amount received (Rs)" name="amount" inputMode="decimal" required defaultValue={i.balance} />
                <AccountField accounts={accounts} label="Received in" />
                <Field label="Date" name="happened_on" type="date" required defaultValue={today()} />
                <Field label="Note (optional)" name="note" hint="For example, the cheque number." />
              </ActionForm>
            )}
            {payments.length > 0 && (
              <ul className="mt-6 border-t border-navy-line">
                {payments.map((p) => (
                  <li key={p.id} className="border-b border-navy-line py-3">
                    <p className="flex justify-between gap-3 tabular-nums"><span>{showDate(p.happened_on)}</span><span className="font-semibold">{money(p.amount)}</span></p>
                    <p className="text-[0.9375rem] text-pale">{accounts.find((a) => a.id === p.account_id)?.name}. {p.description}</p>
                    <details className="mt-1"><summary className="link inline-block">Remove</summary><ActionForm action={voidEntry} submit="Remove this payment" look="btn-outline" className="mt-3"><input type="hidden" name="id" value={p.id} /></ActionForm></details>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Dates">
            <p className="mb-4">{i.submitted_on ? <>Submitted {showDate(i.submitted_on)}. Payment due {showDate(i.due_on)}.</> : "Not submitted to the client yet."}</p>
            {open && (
              <ActionForm action={submitInvoice} submit={i.submitted_on ? "Change date" : "Mark as submitted"} look="btn-outline" keep className="grid gap-4">
                <input type="hidden" name="id" value={id} />
                <Field label="Submitted on" name="submitted_on" type="date" required defaultValue={i.submitted_on ?? today()} hint="The due date follows from the client's payment days." />
              </ActionForm>
            )}
          </Panel>
          {i.notes && <Panel title="Private notes"><p className="whitespace-pre-wrap text-pale">{i.notes}</p></Panel>}
          {open && (i.balance > 0 || i.paid === 0) && (
            <Panel title="Close this invoice">
              {i.paid > 0 && <><p className="mb-3 text-pale">If the client deducted a little more than expected, write off the rest.</p><ActionForm action={writeOff} submit={`Write off Rs ${money(i.balance)}`} look="btn-outline" confirm={`Write off the remaining Rs ${money(i.balance)}? The invoice will count as received.`}><input type="hidden" name="id" value={id} /></ActionForm></>}
              {i.paid === 0 && <><p className="mb-3 text-pale">A cancelled invoice keeps its number and no longer counts as owed.</p><ActionForm action={cancelInvoice} submit="Cancel invoice" look="btn-outline" confirm="Cancel this invoice? This cannot be undone."><input type="hidden" name="id" value={id} /></ActionForm></>}
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
