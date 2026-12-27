import Link from "next/link";
import { business } from "@/content/business";
import { categories } from "@/content/categories";
import { services } from "@/content/services";
import { solar } from "@/content/solar";
import { FooterContact } from "./footer-contact";
import { Icon } from "./icons";

const company = [
  ["/about", "About"],
  ["/clients", "Clients"],
  ["/projects", "Projects"],
  ["/resources", "Resources"],
  ["/contact", "Contact"],
  ["/request-quote", "Request a quote"],
];

function Column({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <h2 className="text-lg">{title}</h2>
      <ul className="mt-3">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="inline-block py-1.5 text-pale hover:text-white hover:underline">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const a = business.address;
  return (
    <footer className="border-t border-navy-line">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.2fr_1fr_0.8fr]">
        <div>
          <p className="font-display text-2xl leading-tight font-semibold">{business.name}</p>
          <p className="mt-1 text-pale">{business.tagline}</p>
          <address className="mt-5 grid gap-1 not-italic text-pale">
            <FooterContact />
            <a href={business.directionsHref} target="_blank" rel="noopener noreferrer" className="flex gap-2.5 py-1.5 hover:text-white">
              <Icon name="pin" className="mt-0.5 size-5" />
              <span>
                {a.street}, {a.area}, {a.city} {a.postalCode}, {a.country}
                <span className="sr-only"> (opens directions in a new tab)</span>
              </span>
            </a>
          </address>
        </div>
        <Column title="Services" links={[...services.map((s) => [`/services/${s.slug}`, s.name]), [solar.path, solar.name]]} />
        <Column title="Parts catalog" links={[["/products", "Search all parts"], ...categories.map((c) => [`/products/category/${c.slug}`, c.name])]} />
        <Column title="Company" links={company} />
      </div>
      <div className="border-t border-navy-soft">
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-1 py-5 text-[0.9375rem] text-pale">
          <p className="mr-auto">© 2026 {business.name}</p>
          {/* The www address is the one GeekBridge's own site names as its main one. */}
          <p>Powered by <a href="https://www.geekbridge.co" target="_blank" rel="noopener" className="inline-block py-1.5 font-medium text-white hover:underline">GeekBridge<span className="sr-only"> (opens in a new tab)</span></a></p>
          <Link href="/privacy" className="py-1.5 hover:text-white hover:underline">Privacy</Link>
          <Link href="/terms" className="py-1.5 hover:text-white hover:underline">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
