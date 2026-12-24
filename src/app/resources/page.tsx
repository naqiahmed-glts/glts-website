import Link from "next/link";
import { EnquiryBand, PageHeader } from "@/components/ui";
import { articles } from "@/content/articles";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chiller & HVAC Maintenance Guides | GLTS Resources",
  description:
    "Practical guides for facility and procurement teams on chiller maintenance, choosing a chiller type, descaling heat exchangers and identifying parts.",
  path: "/resources",
});

export default function ResourcesPage() {
  return (
    <>
      <PageHeader crumbs={[{ name: "Resources", path: "/resources" }]} title="Guides for facility and procurement teams" lead="Practical notes on looking after cooling plant and ordering the right part." />
      <section className="section">
        <ul className="wrap grid gap-6 md:grid-cols-2">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link href={`/resources/${a.slug}`} className="group block h-full cut border border-navy-line p-6 transition-colors hover:border-mint md:p-8">
                <h2 className="text-2xl group-hover:text-mint">{a.title}</h2>
                <p className="mt-3 text-pale">{a.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <EnquiryBand title="Have a technical question?" text="Describe the equipment and what you are seeing, and we will review it." />
    </>
  );
}
