import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory } from "@/content/categories";
import { getService } from "@/content/services";
import { PAGE_SIZE, pageCount, productsIn, toItem } from "@/lib/catalog";
import { ProductCard } from "./catalog-search";
import { CheckList, EnquiryBand, PageHeader } from "./ui";

export const categoryPath = (slug: string, page = 1) => `/products/category/${slug}${page > 1 ? `/page/${page}` : ""}`;

export async function CategoryPage({ slug, page }: { slug: string; page: number }) {
  const c = getCategory(slug);
  if (!c) notFound();
  const pages = await pageCount(slug);
  if (page > pages) notFound();
  const items = (await productsIn(slug)).slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(toItem);
  const service = getService(c.relatedService)!;
  return (
    <>
      <PageHeader crumbs={[{ name: "Parts Catalog", path: "/products" }, { name: c.name, path: categoryPath(slug, page) }]} title={page > 1 ? `${c.name}, page ${page}` : `${c.name} for chillers and HVAC`} lead={c.short}>
        <Link href="/request-quote?type=parts" className="btn btn-primary mt-8">Request a part</Link>
      </PageHeader>
      {items.length > 0 && (
        <section className="section bg-navy">
          <div className="wrap">
            <h2>Listed parts</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => <li key={item.id}><ProductCard item={item} /></li>)}
            </ul>
            {pages > 1 && (
              <nav aria-label="Pages" className="mt-10">
                <ul className="flex flex-wrap gap-2">
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <li key={n}><Link href={categoryPath(slug, n)} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`} className={`btn min-w-12 px-3 ${n === page ? "btn-primary" : "btn-outline"}`}>{n}</Link></li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </section>
      )}
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2>Choosing the right part</h2>
            <div className="mt-6 grid gap-4 text-lg text-pale">{c.intro.map((p) => <p key={p}>{p}</p>)}</div>
            <p className="mt-6">Not sure the part is the fault? See <Link href={`/services/${service.slug}`} className="link">{service.name}</Link>.</p>
          </div>
          <div className="cut border border-navy-line bg-navy p-6 md:p-8">
            <h2 className="mb-6 text-2xl">What to send us</h2>
            <CheckList items={c.identify} />
            <Link href="/request-quote?type=parts" className="btn btn-primary mt-8">Request a quote</Link>
          </div>
        </div>
      </section>
      <EnquiryBand title={`Enquire about ${c.name}`} text="Include the part number, quantity and equipment model if you have them." href="/request-quote?type=parts" label="Request Parts" />
    </>
  );
}
