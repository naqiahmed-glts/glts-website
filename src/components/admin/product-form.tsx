import { saveProduct } from "@/app/admin/crm-actions";
import { categories } from "@/content/categories";
import type { Product } from "@/lib/crm/data";
import { ActionForm } from "./form";
import { ActiveField, Field } from "./ui";

export function ProductForm({ product: p }: { product?: Product }) {
  return (
    <ActionForm action={saveProduct} submit={p ? "Save item" : "Add item"} keep className="grid gap-5 sm:grid-cols-2">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Field label="Name" name="name" required maxLength={150} defaultValue={p?.name} className="sm:col-span-2" />
      <Field label="Brand" name="brand" maxLength={60} defaultValue={p?.brand ?? ""} />
      <Field label="Part number" name="part_number" maxLength={80} defaultValue={p?.part_number ?? ""} />
      <Field label="Category">
        <select name="category" defaultValue={p?.category ?? ""} className="field"><option value="">Other parts</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
      </Field>
      <Field label="Show on website" hint="Shows the name, brand, part number, description, photo and whether it is in stock. Never the quantity or prices.">
        <select name="on_website" defaultValue={!p || p.on_website ? "yes" : "no"} className="field"><option value="yes">Yes, on the products page</option><option value="no">No, only here</option></select>
      </Field>
      <Field label="Description" className="sm:col-span-2" hint="Shown on the website. Write only what you have checked."><textarea name="description" rows={3} maxLength={3000} defaultValue={p?.description ?? ""} className="field" /></Field>
      {!p && <Field label="Quantity now" name="quantity" inputMode="decimal" />}
      <Field label="Unit" name="unit" maxLength={20} defaultValue={p?.unit ?? "Nos"} />
      {!p && <Field label="Cost of each (Rs)" name="unit_cost" inputMode="decimal" />}
      <Field label="Selling price (Rs)" name="price" inputMode="decimal" defaultValue={p?.price ?? ""} hint="Filled in on invoices, where you can change it." />
      <Field label="Reorder at" name="reorder_at" inputMode="decimal" defaultValue={p?.reorder_at || ""} hint="Warns you when stock falls to this." />
      <Field label="Shelf or store" name="shelf" maxLength={100} defaultValue={p?.shelf ?? ""} />
      {p && <ActiveField active={p.active} yes="In use" no="No longer kept" />}
      <Field label="Private notes" className="sm:col-span-2"><textarea name="notes" rows={2} maxLength={2000} defaultValue={p?.notes ?? ""} className="field" /></Field>
    </ActionForm>
  );
}
