import Link from "next/link";
import { CheckList, EnquiryBand, PageHeader } from "@/components/ui";
import { sectors } from "@/content/clients";
import { getService } from "@/content/services";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "HVAC & MEP Project Capability, Karachi | GLTS",
  description:
    "How GLTS approaches industrial and commercial HVAC and MEP projects, from consultation and design to installation and handover, and how to brief us.",
  path: "/projects",
});

// Case studies are added here only once GLTS and the client approve the facts.
export default function ProjectsPage() {
  const mep = getService("hvac-mep-projects")!;
  return (
    <>
      <PageHeader crumbs={[{ name: "Projects", path: "/projects" }]} title="Projects, from design to handover" lead="We take on HVAC and MEP work for industrial and commercial sites, including new installations, replacements and extensions." />
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            <h2>How we deliver a project</h2>
            <dl className="mt-8 grid gap-6">
              {mep.scope.map((s) => <div key={s.title} className="border-t border-navy-line pt-5"><dt className="text-lg font-semibold">{s.title}</dt><dd className="mt-1 text-pale">{s.text}</dd></div>)}
            </dl>
            <p className="mt-8"><Link href="/services/hvac-mep-projects" className="link">More about HVAC and MEP projects</Link></p>
          </div>
          <div className="self-start cut border border-navy-line bg-navy p-6 md:p-8">
            <h2 className="mb-6 text-2xl">Useful details for a project brief</h2>
            <CheckList items={mep.tellUs} />
            <Link href="/request-quote?type=project" className="btn btn-primary mt-8">Discuss a project</Link>
          </div>
        </div>
      </section>
      <section className="section bg-navy">
        <div className="wrap">
          <h2>Sectors</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {sectors.map((s) => <div key={s.name}><h3>{s.name}</h3><p className="mt-2 text-pale">{s.text}</p></div>)}
          </div>
          <p className="mt-8"><Link href="/clients" className="link">See our client list</Link></p>
        </div>
      </section>
      <EnquiryBand title="Planning a project?" text="Send a short brief or drawings list and we will review the requirements with you." href="/request-quote?type=project" label="Discuss a Project" />
    </>
  );
}
