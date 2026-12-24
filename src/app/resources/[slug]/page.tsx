import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryBand, JsonLd, PageHeader } from "@/components/ui";
import { articles, getArticle } from "@/content/articles";
import { business } from "@/content/business";
import { absolute, BUSINESS_ID, pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/resources/[slug]">) {
  const a = getArticle((await params).slug);
  return a ? pageMeta({ title: a.metaTitle, description: a.metaDescription, path: `/resources/${a.slug}`, type: "article" }) : {};
}

export default async function ArticlePage({ params }: PageProps<"/resources/[slug]">) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const path = `/resources/${a.slug}`;
  const publisher = { "@type": "Organization", "@id": BUSINESS_ID, name: business.name, url: absolute("/") };
  const updated = new Date(a.updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <JsonLd graph={[{ "@type": "Article", headline: a.title, description: a.metaDescription, datePublished: a.published, dateModified: a.updated, mainEntityOfPage: absolute(path), image: absolute("/images/brand/og.png"), author: publisher, publisher }]} />
      <PageHeader crumbs={[{ name: "Resources", path: "/resources" }, { name: a.title, path }]} title={a.title} lead={a.summary} />
      <article className="section">
        <div className="wrap">
          <div className="max-w-3xl">
            <p className="text-pale">Updated <time dateTime={a.updated}>{updated}</time></p>
            {a.sections.map((s) => (
              <section key={s.heading} className="mt-10">
                <h2 className="text-2xl md:text-[1.75rem]">{s.heading}</h2>
                {s.paragraphs?.map((p) => <p key={p} className="mt-4 text-lg">{p}</p>)}
                {s.list && <ul className="mt-4 list-disc space-y-2 pl-6 text-lg marker:text-mint">{s.list.map((i) => <li key={i}>{i}</li>)}</ul>}
                {s.table && (
                  <div className="mt-5 overflow-x-auto cut border border-navy-line" tabIndex={0} role="region" aria-label={s.heading}>
                    <table className="w-full min-w-[32rem] text-left">
                      <thead className="bg-navy text-white"><tr>{s.table.head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                      <tbody>{s.table.rows.map((r) => <tr key={r[0]} className="border-t border-navy-line align-top even:bg-navy"><th scope="row" className="px-4 py-3 font-semibold">{r[0]}</th>{r.slice(1).map((c) => <td key={c} className="px-4 py-3">{c}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
            <aside className="mt-12 cut bg-navy p-6">
              <h2 className="text-xl">Related pages</h2>
              <ul className="mt-2">{a.links.map((l) => <li key={l.href}><Link href={l.href} className="link inline-block py-1.5">{l.label}</Link></li>)}</ul>
            </aside>
            <p className="mt-8 text-pale">This guide is general information. Follow the manufacturer’s instructions and your site’s safety procedures.</p>
          </div>
        </div>
      </article>
      <EnquiryBand />
    </>
  );
}
