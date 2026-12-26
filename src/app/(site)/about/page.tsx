import Image from "next/image";
import Link from "next/link";
import { EnquiryBand, PageHeader } from "@/components/ui";
import { business } from "@/content/business";
import { clients } from "@/content/clients";
import { pageMeta } from "@/lib/seo";
import workshop from "../../../../public/images/company/glts-workshop.png";

export const metadata = pageMeta({
  title: "About Green Leaf Technical Services Karachi | GLTS",
  description:
    "GLTS brings more than 20 years of electrical, mechanical, HVAC and fabrication expertise to industrial and commercial sites, from its base in Karachi.",
  path: "/about",
});

const capabilities = [
  { name: "HVAC", text: "Chiller repair, plant operation and maintenance, descaling and system installation." },
  { name: "Mechanical", text: "Compressor strip-down, overhaul and component replacement." },
  { name: "Electrical", text: "Motor rewinding and troubleshooting of chiller control panels." },
  { name: "Fabrication", text: "Fabrication work in support of HVAC and mechanical projects." },
];
const values = [
  { name: "Improvement", text: "We look for the cause of a fault, so the repair leaves the system in better shape." },
  { name: "Proficiency", text: "Our work is centred on equipment we know: chillers, compressors and their controls." },
  { name: "Excellence", text: "We agree the scope clearly, then carry it through to handover with care." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader crumbs={[{ name: "About", path: "/about" }]} title="Technical people for demanding cooling systems" lead="Green Leaf Technical Services is a Karachi company working in electrical, mechanical, HVAC and fabrication services." />
      <section className="section">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2>From concept to handover</h2>
            <div className="mt-6 grid gap-4 text-lg text-pale">
              <p>With more than 20 years of expertise, our engineers and technicians support clients from the first design discussion to the finished installation, and then keep the plant running.</p>
              <p>Much of our work takes place in plant rooms and on the workshop bench: finding faults, rebuilding compressors, cleaning heat exchangers and identifying the right replacement part.</p>
            </div>
          </div>
          <Image src={workshop} alt="GLTS technicians working on a compressor in the workshop" preload sizes="(min-width: 1024px) 36rem, 92vw" className="w-full cut" />
        </div>
      </section>
      <section className="section bg-navy">
        <div className="wrap">
          <h2>What we do</h2>
          <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {capabilities.map((c) => <div key={c.name} className="border-t border-navy-line pt-5"><dt className="text-xl font-semibold">{c.name}</dt><dd className="mt-2 text-pale">{c.text}</dd></div>)}
          </dl>
          <p className="mt-8"><Link href="/services" className="link">See all services</Link></p>
        </div>
      </section>
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <h2>What guides our work</h2>
          <dl className="grid gap-7">
            {values.map((v) => <div key={v.name}><dt className="text-xl font-semibold">{v.name}</dt><dd className="mt-1.5 text-pale">{v.text}</dd></div>)}
          </dl>
        </div>
      </section>
      <section className="section bg-navy">
        <div className="wrap grid gap-10 md:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-2xl">Who we work with</h2>
            <p className="mt-4 text-pale">Our client list has {clients.length} entries across industrial, pharmaceutical and commercial organisations.</p>
            <p className="mt-4"><Link href="/clients" className="link">View the client list</Link></p>
          </div>
          <div>
            <h2 className="text-2xl">Where to find us</h2>
            <p className="mt-4 text-pale">{business.address.street}, {business.address.area}, {business.address.city} {business.address.postalCode}</p>
            <p className="mt-4"><Link href="/contact" className="link">Contact and directions</Link></p>
          </div>
        </div>
      </section>
      <EnquiryBand />
    </>
  );
}
