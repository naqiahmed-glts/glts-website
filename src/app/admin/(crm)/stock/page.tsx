import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Figures, PageTitle, Table } from "@/components/admin/ui";
import { getCategory } from "@/content/categories";
import { money } from "@/lib/crm/calc";
import { isLow, listProducts } from "@/lib/crm/data";
import { normalizePart } from "@/lib/catalog-validate";

export const metadata: Metadata = { title: "Stock | GLTS admin" };

export default async function StockPage({ searchParams }: PageProps<"/admin/stock">) {
  const [query, products] = await Promise.all([searchParams, listProducts()]);
  if (!products) return <><PageTitle title="Stock" /><Empty>Stock is not installed yet. Run supabase/stock.sql once in the Supabase SQL Editor, then reload this page.</Empty></>;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 80) : "";
  const lowOnly = query.show === "low";
  const part = normalizePart(q);
  const shown = products.filter((p) => (!lowOnly || isLow(p)) && (!q || [p.name, p.brand, p.part_number, p.shelf].join(" ").toLowerCase().includes(q.toLowerCase()) || (part && normalizePart(p.part_number ?? "").includes(part))));
  const value = products.reduce((s, p) => s + p.on_hand * (p.average_cost ?? 0), 0);
  return (
    <>
      <PageTitle title="Stock"><Link href="/admin/stock/new" className="btn btn-primary">Add item</Link></PageTitle>
      <Figures items={[
        { label: "Items in stock", value: money(products.filter((p) => p.on_hand > 0).length) },
        { label: "Value at average cost", value: `Rs ${money(Math.round(value))}`, note: products.some((p) => p.on_hand > 0 && p.average_cost === null) ? "Items without a cost are not counted" : undefined },
        { label: "Low stock", value: money(products.filter(isLow).length), href: "/admin/stock?show=low" },
        { label: "On the website", value: money(products.filter((p) => p.on_website && p.active).length), href: "/products" },
      ]} />
      <form role="search" className="my-6 flex flex-wrap items-end gap-3">
        <label className="w-full max-w-sm"><span className="mb-1 block font-medium">Find an item</span><input name="q" type="search" maxLength={80} defaultValue={q} className="field" /></label>
        <button className="btn btn-outline">Search</button>
        {(q || lowOnly) && <Link href="/admin/stock" className="link py-2.5">Show all</Link>}
      </form>
      {shown.length ? (
        <Table label="Stock" head={["Item", "Part number", "Category", "Shelf", ">In stock", ">Average cost", ">Selling price", "Website"]}>
          {shown.map((p) => (
            <tr key={p.id}>
              <td className="min-w-48"><Link href={`/admin/stock/${p.id}`} className="link">{p.name}</Link>{!p.active && <span className="text-pale"> (no longer kept)</span>}</td>
              <td>{[p.brand, p.part_number].filter(Boolean).join(" ")}</td><td>{p.category ? getCategory(p.category)?.name : "Other parts"}</td><td>{p.shelf}</td>
              <td className={`num ${isLow(p) ? "font-semibold text-error" : ""}`}>{money(p.on_hand)} {p.unit}{isLow(p) && <span className="block">Low</span>}</td>
              <td className="num">{p.average_cost !== null && money(p.average_cost)}</td><td className="num">{p.price !== null && money(p.price)}</td><td>{p.on_website && p.active ? "Shown" : "Hidden"}</td>
            </tr>
          ))}
        </Table>
      ) : <Empty>{products.length ? "No items match." : "No stock yet. Add your first item."}</Empty>}
    </>
  );
}
