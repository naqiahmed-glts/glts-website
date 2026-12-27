import Link from "next/link";
import { Icon } from "@/components/icons";
import { SolarDiagram } from "@/components/solar-diagram";
import { SolarSizer } from "@/components/solar-sizer";
import { CheckList, EnquiryBand, JsonLd, PageHeader, Steps, WhatsAppLink } from "@/components/ui";
import { business } from "@/content/business";
import { PLAN, solar } from "@/content/solar";
import { absolute, BUSINESS_ID, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: solar.metaTitle, description: solar.metaDescription, path: solar.path });

const quote = `/request-quote?service=${solar.slug}`;

export default function SolarPage() {
  return (
    <>
      <JsonLd graph={[{ "@type": "Service", "@id": absolute(`${solar.path}#service`), name: solar.name, serviceType: "Solar power system design, installation and maintenance", description: solar.metaDescription, url: absolute(solar.path), provider: { "@type": "HVACBusiness", "@id": BUSINESS_ID, name: business.name } }]} />
      <PageHeader crumbs={[{ name: "Solar Services", path: solar.path }]} title={solar.name} lead={solar.lead} aside={<SolarDiagram />}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href={quote} className="btn btn-primary">Request a site survey</Link>
          <WhatsAppLink className="btn btn-outline" />
        </div>
      </PageHeader>

      <section className="section">
        <div className="wrap">
          <h2>Where solar fits</h2>
          <ul className="cells mt-10 sm:grid-cols-2">
            {solar.places.map((p) => (
              <li key={p.title} className="p-6 md:p-8">
                <h3 className="text-2xl">{p.title}</h3>
                <p className="mt-3 text-pale">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-navy">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-16">
          <div>
            <h2>What size would you need?</h2>
            <p className="mt-6 text-lg text-pale">Type your monthly units for a first idea of the size. It assumes solar covers all of them.</p>
            <p className="mt-4 text-pale">This is a rough guide, not a quotation. It counts {PLAN.unitsPerKwDay} units a day from each kilowatt, averaged over the year, and {PLAN.panelSqFt} sq ft for each panel, without walkways or gaps for shading. Your roof, its direction and the shade on it change the result, so we measure before we quote.</p>
          </div>
          <SolarSizer />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>What we do</h2>
          <dl className="mt-10 grid gap-x-16 border-t border-navy-line lg:grid-cols-2">
            {solar.work.map((w) => (
              <div key={w.title} className="border-b border-navy-line py-6">
                <dt className="text-lg font-semibold">{w.title}</dt>
                <dd className="mt-1 text-pale">{w.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section bg-navy">
        <div className="wrap">
          <h2 className="mb-10">From survey to switch-on</h2>
          <Steps steps={solar.steps} />
          <div className="mt-14 grid gap-8 cut border border-navy-line p-6 md:p-8 lg:grid-cols-[1fr_1.4fr_auto] lg:items-center lg:gap-12">
            <h3 className="text-2xl">What to send us</h3>
            <CheckList items={solar.tellUs} />
            <Link href={quote} className="btn btn-primary">Start your request</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap max-w-4xl">
          <h2>Common questions</h2>
          <div className="mt-6 border-t border-navy-line">
            {solar.faqs.map((f) => (
              <details key={f.q} className="group border-b border-navy-line">
                <summary className="flex min-h-14 list-none items-center gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  <span className="flex-1">{f.q}</span>
                  <Icon name="chevron" className="size-5 text-mint transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-pale">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <EnquiryBand title="Send us your electricity bill" text="Tell us where the site is and what you want to run. We will review it and arrange a survey." href={quote} label="Request a site survey" />
    </>
  );
}
