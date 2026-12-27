import Image from "next/image";
import Link from "next/link";
import { CategoryCells } from "@/components/category-cells";
import { ChillerModel } from "@/components/chiller-model";
import { Icon } from "@/components/icons";
import { LogoBand } from "@/components/logo-band";
import { EnquiryBand, HeroPicture, heroText, JsonLd, PartSearch, Steps } from "@/components/ui";
import { business, processSteps } from "@/content/business";
import { clients, sectors } from "@/content/clients";
import { services } from "@/content/services";
import { absolute, BUSINESS_ID, businessSchema, pageMeta } from "@/lib/seo";
import rooftop from "../../../public/images/company/rooftop-hvac.jpg";
import workshop from "../../../public/images/company/glts-workshop.png";

export const metadata = pageMeta({
  title: "Industrial HVAC & Chiller Services Pakistan | GLTS",
  description:
    "Green Leaf Technical Services provides industrial HVAC maintenance, chiller repair, compressor overhauling and HVAC parts sourcing in Karachi, Pakistan.",
  path: "/",
});

/** Upper two labels, then lower two; positions match the model so the leader lines do not cross. */
const components = [
  { part: "compressor", name: "Compressor", job: "Overhaul and motor rewinding", href: "/services/compressor-overhauling", edge: "border-b" },
  { part: "controls", name: "Controls", job: "Sensors, cards and controllers", href: "/services/industrial-chiller-oem-parts", edge: "border-b" },
  { part: "evaporator", name: "Evaporator", job: "Chiller repair and maintenance", href: "/services/chiller-repair-maintenance", edge: "border-t" },
  { part: "condenser", name: "Condenser", job: "Descaling and tube cleaning", href: "/services/heat-exchanger-descaling", edge: "border-t" },
];

export default function Home() {
  return (
    <>
      <JsonLd graph={[businessSchema, { "@type": "WebSite", "@id": absolute("/#website"), url: absolute("/"), name: business.name, inLanguage: "en-PK", publisher: { "@id": BUSINESS_ID } }]} />

      <section className="relative overflow-hidden border-b border-navy-line bg-navy">
        <HeroPicture src={rooftop} alt="Rooftop condensing units, ducting and an air handling unit under a blue sky" />
        <div className={`wrap relative pb-14 md:pb-20 ${heroText}`}>
          <h1 className="max-w-3xl">Industrial HVAC &amp; Chiller Solutions in Pakistan</h1>
          <p className="mt-6 max-w-xl text-lg text-pale">
            Repair, maintenance, overhaul and technical parts sourcing for commercial and industrial cooling, from our base in Karachi.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/request-quote" className="btn btn-primary">Request a Quote</Link>
            <Link href="/products" className="btn btn-outline">Browse Parts</Link>
          </div>
        </div>
      </section>

      <section data-chiller className="section overflow-hidden border-b border-navy-line bg-navy">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center lg:gap-16">
          <div>
            <h2>What we do on a chiller</h2>
            <p className="mt-5 max-w-lg text-lg text-pale">Choose a component to see the work we do on it.</p>
          </div>
          <nav aria-label="Services by chiller component" className="relative">
            <ChillerModel className="absolute inset-0 size-full" />
            <ul className="relative grid h-[34rem] grid-cols-2 content-between gap-x-6 sm:h-[38rem] sm:gap-x-24">
              {components.map((c) => (
                <li key={c.part}>
                  <Link href={c.href} data-part={c.part} className={`group block h-full border-navy-line bg-navy py-3 ${c.edge}`}>
                    <span className="font-display text-lg font-semibold group-hover:text-mint sm:text-xl">{c.name}</span>
                    <span className="mt-1 block text-[0.9375rem] leading-snug text-pale">{c.job}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <section className="border-b border-navy-line">
        <div className="wrap grid gap-6 py-12 lg:grid-cols-[1fr_1.4fr] lg:items-center lg:gap-16">
          <div>
            <h2 className="text-3xl">Need a chiller part?</h2>
            <p className="mt-2 text-pale">Search the catalog. If the number is not listed, you can send it to us as a sourcing request.</p>
          </div>
          <PartSearch id="home-part-search" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Services</h2>
          <p className="mt-4 max-w-2xl text-lg text-pale">Specialist chiller, compressor and parts work, backed by plant maintenance, descaling and project installation.</p>
          <ul className="relative mt-12 border-t border-navy-line">
            {services.map((s) => (
              <li key={s.slug} className="index-row border-b border-navy-line lg:w-[56%]">
                <Link href={`/services/${s.slug}`} className="group flex items-start gap-5 py-6">
                  <span className="flex-1">
                    <span className="block font-display text-xl leading-tight font-semibold transition-colors group-hover:text-mint sm:text-2xl lg:text-[1.75rem]">{s.name}</span>
                    <span className="mt-2 block text-pale">{s.summary}</span>
                  </span>
                  <Icon name="arrow" className="mt-1.5 size-6 text-mint transition-transform group-hover:translate-x-1" />
                </Link>
                <Image src={s.image} alt="" sizes="(min-width: 1024px) 32rem, 92vw" className="index-photo cut object-cover max-lg:mb-8 max-lg:aspect-[16/9] max-lg:w-full lg:aspect-[4/3]" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-navy">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Image src={workshop} alt="GLTS technicians working on a compressor in the workshop" sizes="(min-width: 1024px) 38rem, 92vw" className="cut w-full" />
          <div>
            <h2>More than 20 years of hands-on expertise</h2>
            <p className="mt-6 text-lg text-pale">
              Green Leaf Technical Services works across electrical, mechanical, HVAC and fabrication disciplines, with specialist knowledge of chillers, compressors and their controls.
            </p>
            <p className="mt-4 text-pale">Our client list has {clients.length} entries across manufacturing, pharmaceuticals, food, textiles, banking and hospitality.</p>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/about" className="link py-1">About GLTS</Link>
              <Link href="/clients" className="link py-1">See the client list</Link>
            </p>
          </div>
        </div>
      </section>
      <LogoBand label="Selected clients" />

      <section className="section">
        <div className="wrap">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2>Parts by category</h2>
              <p className="mt-4 max-w-2xl text-lg text-pale">Each category explains which details identify the right part, so your request can be checked properly.</p>
            </div>
            <Link href="/products" className="btn btn-outline shrink-0 self-start lg:self-auto">Open the parts catalog</Link>
          </div>
          <CategoryCells className="mt-12" />
        </div>
      </section>

      <section className="section bg-navy">
        <div className="wrap">
          <h2>Sectors we work with</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {sectors.map((s) => (
              <div key={s.name}>
                <h3 className="text-2xl">{s.name}</h3>
                <p className="mt-3 text-pale">{s.text}</p>
                <p className="mt-4 text-pale"><span className="font-semibold text-white">Clients include:</span> {s.clients.join(", ")}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="mb-12">How an enquiry works</h2>
          <Steps steps={processSteps} />
        </div>
      </section>

      <EnquiryBand title="Send a service or parts enquiry" />
    </>
  );
}
