import Link from "next/link";
import { LogoBand } from "@/components/logo-band";
import { EnquiryBand, PageHeader } from "@/components/ui";
import { clients } from "@/content/clients";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Our Clients in Industry, Pharma & Commerce | GLTS",
  description:
    "See the industrial, pharmaceutical, food, textile, retail and hospitality organisations on the Green Leaf Technical Services client list.",
  path: "/clients",
});

export default function ClientsPage() {
  return (
    <>
      <PageHeader crumbs={[{ name: "Clients", path: "/clients" }]} title="Organisations we have worked with" lead={`The GLTS client list has ${clients.length} entries, from pharmaceutical plants and packaging lines to banks and hotels.`} />
      <LogoBand label="Selected client logos" />
      <section className="section">
        <div className="wrap">
          <h2>Client list</h2>
          <ul className="mt-6 gap-x-12 border-t border-navy-line md:columns-2 lg:columns-3">
            {clients.map((name) => <li key={name} className="break-inside-avoid border-b border-navy-line py-3">{name}</li>)}
          </ul>
          <p className="mt-8 text-pale">Names and logos belong to their respective owners and do not imply endorsement. For the kind of work we take on, see <Link href="/projects" className="link">Projects</Link>.</p>
        </div>
      </section>
      <EnquiryBand />
    </>
  );
}
