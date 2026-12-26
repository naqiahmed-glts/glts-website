import { saveClient } from "@/app/admin/crm-actions";
import type { Client } from "@/lib/crm/data";
import { ActionForm } from "./form";
import { ActiveField, Field } from "./ui";

export function ClientForm({ client: c }: { client?: Client }) {
  return (
    <ActionForm action={saveClient} submit={c ? "Save client" : "Add client"} keep className="grid gap-5 sm:grid-cols-2">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="Name" name="name" required defaultValue={c?.name} hint="As it should appear on invoices." className="sm:col-span-2" />
      <Field label="Address" className="sm:col-span-2"><textarea name="address" rows={2} maxLength={500} defaultValue={c?.address ?? ""} className="field" /></Field>
      <Field label="Contact person" name="contact_person" defaultValue={c?.contact_person ?? ""} />
      <Field label="Phone" name="phone" type="tel" defaultValue={c?.phone ?? ""} />
      <Field label="Email" name="email" type="email" defaultValue={c?.email ?? ""} />
      <Field label="Payment days" name="payment_days" inputMode="numeric" defaultValue={c?.payment_days ?? 60} hint="Days to pay after an invoice is submitted." />
      <Field label="N.T.N. #" name="ntn" defaultValue={c?.ntn ?? ""} />
      <Field label="S.T. Reg. #" name="strn" defaultValue={c?.strn ?? ""} />
      <fieldset className="grid gap-5 border border-navy-line p-4 sm:col-span-2 sm:grid-cols-2">
        <legend className="px-2 font-semibold">Tax this client deducts before paying</legend>
        <Field label="GST invoices: income tax %" name="goods_income_wht" inputMode="decimal" defaultValue={c?.goods_income_wht ?? 5.5} />
        <Field label="SRB invoices: income tax %" name="services_income_wht" inputMode="decimal" defaultValue={c?.services_income_wht ?? 15} />
        <Field label="GST invoices: share of sales tax %" name="goods_sales_wht" inputMode="decimal" defaultValue={c?.goods_sales_wht ?? 0} />
        <Field label="SRB invoices: share of sales tax %" name="services_sales_wht" inputMode="decimal" defaultValue={c?.services_sales_wht ?? 20} />
      </fieldset>
      <Field label="Private notes" className="sm:col-span-2"><textarea name="notes" rows={2} maxLength={2000} defaultValue={c?.notes ?? ""} className="field" /></Field>
      {c && <ActiveField active={c.active} yes="Active" no="Hidden from new documents" />}
    </ActionForm>
  );
}
