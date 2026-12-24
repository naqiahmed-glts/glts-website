import Image from "next/image";
import Link from "next/link";
import { EnquiryBand, PageHeader } from "@/components/ui";
import { services } from "@/content/services";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Industrial & Commercial HVAC Services Karachi | GLTS",
  description:
    "Six technical HVAC services from GLTS in Karachi: chiller repair, compressor overhaul, parts sourcing, plant maintenance, descaling and MEP projects.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader crumbs={[{ name: "Services", path: "/services" }]} title="HVAC, chiller and MEP services" lead="Choose a service to see its scope, the equipment it covers and what to send with your enquiry." />
      <section className="section bg-navy">
        <ul className="wrap grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="group flex h-full flex-col overflow-hidden cut border border-navy-line bg-navy-deep transition-colors hover:border-mint">
                <Image src={s.image} alt="" loading={i < 3 ? "eager" : "lazy"} sizes="(min-width: 1024px) 24rem, (min-width: 768px) 45vw, 92vw" className="aspect-[4/3] w-full object-cover" />
                <span className="flex flex-1 flex-col p-6">
                  <h2 className="text-xl group-hover:text-mint">{s.name}</h2>
                  <span className="mt-2.5 text-pale">{s.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <EnquiryBand title="Not sure which service fits?" text="Describe the equipment and the problem. We will direct your enquiry to the right work." />
    </>
  );
}
