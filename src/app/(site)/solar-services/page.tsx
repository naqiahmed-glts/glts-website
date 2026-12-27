import Link from "next/link";
import { FacebookVideo } from "@/components/facebook-video";
import { Icon } from "@/components/icons";
import { SolarCalculator } from "@/components/solar-calculator";
import { SolarDiagram } from "@/components/solar-diagram";
import { SocialLinks } from "@/components/social-links";
import { CheckList, EnquiryBand, JsonLd, PageHeader, Steps } from "@/components/ui";
import { business, solarContact } from "@/content/business";
import { solar } from "@/content/solar";
import { absolute, BUSINESS_ID, pageMeta } from "@/lib/seo";
import { ASSUME } from "@/lib/solar-calc";
import banner from "../../../../public/images/solar/solar-banner.jpg";

export const metadata = pageMeta({ title: solar.metaTitle, description: solar.metaDescription, path: solar.path });

const quote = `/request-quote?service=${solar.slug}`;

const tall = solar.projects.filter((p) => p.poster.height > p.poster.width);
const wide = solar.projects.filter((p) => !tall.includes(p));

function ProjectText({ project: p }: { project: (typeof solar.projects)[number] }) {
  return (
    <div>
      <h3 className="text-2xl">{p.title}</h3>
      <p className="mt-3 text-pale">{p.text}</p>
      <p className="mt-4"><a href={p.url} target="_blank" rel="noopener noreferrer" className="link">Watch on Facebook<span className="sr-only">: {p.title} (opens in a new tab)</span></a></p>
    </div>
  );
}

export default function SolarPage() {
  return (
    <>
      <JsonLd graph={[{ "@type": "Service", "@id": absolute(`${solar.path}#service`), name: solar.name, serviceType: "Solar power system design, installation and maintenance", description: solar.metaDescription, url: absolute(solar.path), provider: { "@type": "HVACBusiness", "@id": BUSINESS_ID, name: business.name } }]} />
      <PageHeader crumbs={[{ name: "Solar Services", path: solar.path }]} title={solar.name} lead={solar.lead} image={{ src: banner, alt: "Solar panels on a hillside at sunset, with close-ups of mounting clamps, batteries, breakers and cable connectors" }}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href={quote} className="btn btn-primary">Request a site survey</Link>
          <a href="#calculator" className="btn btn-outline">Open the calculator</a>
        </div>
      </PageHeader>

      <section className="section bg-navy">
        <div className="wrap">
          <h2>How each system works</h2>
          <p className="mt-5 mb-10 max-w-2xl text-lg text-pale">Choose a system and a time of day to see where the power comes from and where it goes.</p>
          <SolarDiagram />
        </div>
      </section>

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

      <section id="calculator" className="section scroll-mt-18 bg-navy">
        <div className="wrap">
          <h2>Solar calculator</h2>
          <p className="mt-5 mb-10 max-w-2xl text-lg text-pale">Work out the panels, inverter and batteries you would need, from your bill or from your appliances.</p>
          <SolarCalculator quote={quote} whatsapp={solarContact.whatsappHref} />
          <details className="group mt-6 border-y border-navy-line">
            <summary className="flex min-h-14 list-none items-center gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden"><span className="flex-1">How this is worked out</span><Icon name="chevron" className="size-5 text-mint transition-transform group-open:rotate-180" /></summary>
            <div className="grid max-w-3xl gap-3 pb-6 text-pale">
              <p>Sunshine is the 2001 to 2025 average for each city from <a href="https://power.larc.nasa.gov/" className="link">NASA POWER</a>, for panels facing south and tilted at the city’s latitude. {ASSUME.performance * 100}% of it is counted, to allow for heat, dust, wiring and the inverter.</p>
              <p>Panels are {ASSUME.panelWatts} W and {ASSUME.panelSqFt} sq ft each, without walkways or gaps for shade. {ASSUME.battery.lithium * 100}% of a lithium battery’s rated size is counted as usable, and {ASSUME.battery.lead * 100}% of a lead-acid one. Off-grid batteries are sized for one night, not for cloudy days. Charging and using a battery loses about 10%, so units used and sold add up to slightly less than units made.</p>
              <p>The inverter has a {Math.round((ASSUME.headroom - 1) * 100)}% margin over the load. Motors and pumps can need more to start. Winter output is lower than the yearly average, which matters most off-grid.</p>
              <p>Savings use only the prices you type. They do not allow for price changes, maintenance or finance.</p>
            </div>
          </details>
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

      <section id="projects" className="section scroll-mt-18 bg-navy">
        <div className="wrap">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
            <h2>Projects</h2>
            <div className="flex items-center gap-4">
              <p className="text-pale">See more of our work</p>
              <SocialLinks links={solarContact.social ?? []} />
            </div>
          </div>
          <ul className="mt-10 grid gap-14">
            {wide.map((p) => (
              <li key={p.url} className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-center lg:gap-14">
                <FacebookVideo url={p.url} title={p.title} poster={p.poster} alt={p.alt} />
                <ProjectText project={p} />
              </li>
            ))}
          </ul>
          {/* Upright videos: a row to swipe on phones, three across from tablets up. */}
          <ul className="relative -mx-4 mt-14 flex snap-x scroll-px-4 gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:p-0 lg:gap-10">
            {tall.map((p) => (
              <li key={p.url} className="w-60 shrink-0 snap-start sm:w-auto">
                <FacebookVideo url={p.url} title={p.title} poster={p.poster} alt={p.alt} />
                <div className="mt-5"><ProjectText project={p} /></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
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

      <section className="section bg-navy">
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
      <EnquiryBand title="Send us your electricity bill" text="Tell us where the site is and what you want to run. We will review it and arrange a survey." href={quote} label="Request a site survey" contact={solarContact} />
    </>
  );
}
