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
      <Field label="Private notes" className="sm:col-span-2"><textarea name="notes" rows={2} maxLength={2000} defaultValue={c?.notes ?? ""} className="field" /></Field>
      {c && <ActiveField active={c.active} yes="Active" no="Hidden from new documents" />}
    </ActionForm>
  );
}
