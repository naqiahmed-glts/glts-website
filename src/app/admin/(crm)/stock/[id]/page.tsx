import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { moveStock, voidStockMove } from "@/app/admin/crm-actions";
import { ActionForm } from "@/components/admin/form";
import { PhotoForm } from "@/components/admin/photo-form";
import { ProductForm } from "@/components/admin/product-form";
import { Empty, Field, Figures, PageTitle, Panel, Table } from "@/components/admin/ui";
import { money, showDate, stockKinds, today } from "@/lib/crm/calc";
import { getProduct, isLow, listStockMoves } from "@/lib/crm/data";
import { isId } from "@/lib/crm/form";

export const metadata: Metadata = { title: "Stock item | GLTS admin" };

export default async function ProductStockPage({ params }: PageProps<"/admin/stock/[id]">) {
  const { id } = await params;
  const p = isId(id) ? await getProduct(id) : null;
  if (!p) notFound();
  const moves = await listStockMoves(id);
  return (
    <>
      <PageTitle title={p.name} text={[p.brand, p.part_number].filter(Boolean).join(" ")}>
        {p.on_website && p.active && <Link href={`/products/${p.slug}`} className="btn btn-outline">See on website</Link>}
      </PageTitle>
      <Figures items={[
        { label: "In stock", value: `${money(p.on_hand)} ${p.unit}`, note: isLow(p) ? "Low: time to reorder" : undefined },
        { label: "Average cost", value: p.average_cost === null ? "Not known" : `Rs ${money(p.average_cost)}` },
        { label: "Selling price", value: p.price === null ? "Not set" : `Rs ${money(p.price)}` },
      ]} />
      <div className="mt-8 grid items-start gap-6 xl:grid-cols-2">
        <Panel title="Change stock">
          <ActionForm action={moveStock} submit="Update stock" className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="product_id" value={id} />
            <Field label="What happened">
              <select name="kind" className="field"><option value="purchase">Bought: add to stock</option><option value="used">Used or given out: take from stock</option><option value="returned">Returned: add to stock</option><option value="correction">Counted: set to this number</option></select>
            </Field>
            <Field label={`Quantity (${p.unit})`} name="quantity" inputMode="decimal" required />
            <Field label="Cost of each (Rs)" name="unit_cost" inputMode="decimal" hint="Only for items bought." />
            <Field label="Date" name="happened_on" type="date" required defaultValue={today()} />
            <Field label="Note (optional)" name="note" className="sm:col-span-2" hint="For example, the supplier or job." />
          </ActionForm>
          <p className="mt-5 text-pale">This does not move money. Record the payment to the supplier in <Link href="/admin/cash-flow" className="link">Cash flow</Link>. Items picked on an invoice leave stock by themselves.</p>
        </Panel>
        <Panel title="Photo"><PhotoForm product={p} /></Panel>
      </div>
      <h2 className="mt-10 mb-4 text-2xl">Stock history</h2>
      {moves.length ? (
        <Table label="Stock history" head={["Date", "What happened", "Note", ">Quantity", ">Cost of each", "Action"]}>
          {moves.map((m) => (
            <tr key={m.id}>
              <td className="whitespace-nowrap">{showDate(m.happened_on)}</td><td>{m.document_id ? <Link href={`/admin/invoices/${m.document_id}`} className="link">Invoice</Link> : stockKinds[m.kind]}</td><td>{m.note}</td>
              <td className={`num ${m.quantity < 0 ? "text-error" : "text-mint"}`}>{m.quantity > 0 && "+"}{money(m.quantity)}</td><td className="num">{m.unit_cost !== null && money(m.unit_cost)}</td>
              <td>{!m.document_id && <ActionForm action={voidStockMove} submit="Remove" look="btn-outline" confirm="Remove this stock entry?"><input type="hidden" name="id" value={m.id} /></ActionForm>}</td>
            </tr>
          ))}
        </Table>
      ) : <Empty>No stock recorded yet.</Empty>}
      <Panel title="Item details" className="mt-10 max-w-3xl"><ProductForm product={p} /></Panel>
    </>
  );
}
