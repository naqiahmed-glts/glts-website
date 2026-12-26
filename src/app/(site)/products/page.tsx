import Link from "next/link";
import { Suspense } from "react";
import { CatalogSearch, CatalogView } from "@/components/catalog-search";
import { CategoryCells } from "@/components/category-cells";
import { EnquiryBand, PageHeader } from "@/components/ui";
import { categories } from "@/content/categories";
import { listVisible, toItem } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "HVAC & Chiller Spare Parts Catalog | GLTS",
  description:
    "Search HVAC and industrial chiller components by manufacturer, category or part number. Request availability and a quotation from GLTS.",
  path: "/products",
});

export const revalidate = 300;

export default async function ProductsPage() {
  const props = { items: (await listVisible()).map(toItem), categories: categories.map(({ slug, name }) => ({ slug, name })) };
  return (
    <>
      <PageHeader crumbs={[{ name: "Parts Catalog", path: "/products" }]} title="HVAC and chiller spare parts" lead="Find a part by number, brand or category, then request a quotation. We confirm price and availability when we reply." />
      <section className="bg-navy py-10 md:py-14">
        <div className="wrap">
          <Suspense fallback={<CatalogView {...props} />}><CatalogSearch {...props} /></Suspense>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Browse by category</h2>
          <CategoryCells className="mt-10" />
          <p className="mt-8 max-w-3xl text-pale">
            Brand names and part numbers identify the equipment a part is for. Always check compatibility against your model and serial number. <Link href="/resources/how-to-identify-hvac-part-number" className="link">How to identify a part number</Link>
          </p>
        </div>
      </section>
      <EnquiryBand title="Have a list of parts?" text="Send the part numbers and quantities together in one request." href="/request-quote?type=parts" label="Request Parts" />
    </>
  );
}
