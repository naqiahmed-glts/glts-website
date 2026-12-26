import { saveEmployee } from "@/app/admin/crm-actions";
import type { Employee } from "@/lib/crm/data";
import { ActionForm } from "./form";
import { ActiveField, Field } from "./ui";

export function StaffForm({ person: p }: { person?: Employee }) {
  return (
    <ActionForm action={saveEmployee} submit={p ? "Save" : "Add person"} keep className="grid gap-4 sm:grid-cols-2">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Field label="Name" name="name" required maxLength={100} defaultValue={p?.name} />
      <Field label="Job title" name="job_title" defaultValue={p?.job_title ?? ""} />
      <Field label="Monthly salary (Rs)" name="salary" inputMode="decimal" defaultValue={p?.salary ?? ""} hint="Leave empty for someone who only has a loan." />
      <Field label="Monthly allowance (Rs)" name="allowance" inputMode="decimal" defaultValue={p?.allowance ?? ""} />
      <Field label="Phone" name="phone" type="tel" defaultValue={p?.phone ?? ""} />
      {p && <ActiveField active={p.active} yes="Working here" no="Left" />}
      <Field label="Private notes" className="sm:col-span-2"><textarea name="notes" rows={2} maxLength={2000} defaultValue={p?.notes ?? ""} className="field" /></Field>
    </ActionForm>
  );
}
