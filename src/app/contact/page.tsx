import Link from "next/link";
import { Icon } from "@/components/icons";
import { JsonLd, PageHeader } from "@/components/ui";
import { business } from "@/content/business";
import { businessSchema, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact GLTS | HVAC Services Karachi, Pakistan",
  description:
    "Contact Green Leaf Technical Services in North Nazimabad, Karachi for HVAC service, chiller maintenance, project and spare-parts enquiries.",
  path: "/contact",
});

const routes = [
  { href: "/request-quote", title: "Service", text: "Repair, maintenance, overhaul or descaling." },
  { href: "/request-quote?type=parts", title: "Spare parts", text: "Send a part number and quantity." },
  { href: "/request-quote?type=project", title: "Project", text: "Discuss HVAC and MEP design or installation." },
];

export default function ContactPage() {
  const a = business.address;
  return (
    <>
      <JsonLd graph={[businessSchema]} />
      <PageHeader crumbs={[{ name: "Contact", path: "/contact" }]} title="Contact GLTS" lead="Call, message us on WhatsApp or email, or send a quote request with your equipment details." />
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <address className="grid content-start gap-8 not-italic">
            <div>
              <h2 className="text-xl">Phone</h2>
              <a href={business.phoneHref} className="link mt-2 inline-flex items-center gap-2.5 py-1.5 text-xl"><Icon name="phone" /> {business.phoneDisplay}</a>
              <p className="text-pale">From outside Pakistan: {business.phoneInternational}</p>
            </div>
            <div>
              <h2 className="text-xl">WhatsApp</h2>
              <a href={business.whatsappHref} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-flex items-center gap-2.5 py-1.5 text-xl"><Icon name="whatsapp" /> {business.whatsappDisplay}<span className="sr-only"> (opens in a new tab)</span></a>
            </div>
            <div>
              <h2 className="text-xl">Email</h2>
              {business.emails.map((e) => <p key={e} className="mt-2"><a href={`mailto:${e}`} className="link inline-flex items-center gap-2.5 py-1 text-lg break-all"><Icon name="mail" /> {e}</a></p>)}
            </div>
            <div>
              <h2 className="text-xl">Office</h2>
              <p className="mt-2 text-lg">{a.street}<br />{a.area}<br />{a.city} {a.postalCode}, {a.country}</p>
              <a href={business.directionsHref} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-5"><Icon name="pin" /> Get directions<span className="sr-only"> (opens in a new tab)</span></a>
            </div>
          </address>
          <div>
            <h2>Request a quote for</h2>
            <ul className="mt-6 grid gap-4">
              {routes.map((r) => (
                <li key={r.title}>
                  <Link href={r.href} className="group flex items-center gap-4 cut border border-navy-line p-6 transition-colors hover:border-mint">
                    <span className="flex-1"><span className="block text-xl font-semibold">{r.title}</span><span className="text-pale">{r.text}</span></span>
                    <Icon name="arrow" className="size-5 text-mint transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
