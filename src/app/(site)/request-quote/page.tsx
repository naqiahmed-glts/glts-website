import Link from "next/link";
import { EnquiryForm } from "@/components/enquiry-form";
import { PageHeader } from "@/components/ui";
import { business } from "@/content/business";
import { enquiryServices, getEnquiryService } from "@/content/services";
import { getProductById } from "@/lib/catalog";
import { clean, isEnquiryType } from "@/lib/enquiry";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Request an HVAC Service or Parts Quote | GLTS",
  description:
    "Request a quotation for HVAC and chiller service, spare parts or an HVAC and MEP project. Send your equipment details to GLTS in Karachi.",
  path: "/request-quote",
});

const tabs = [
  { type: "service", label: "Service" },
  { type: "parts", label: "Spare parts" },
  { type: "project", label: "Project" },
] as const;

const results = {
  sent: "Your enquiry has been sent.",
  check: "Your enquiry was not sent because some details were missing or invalid. Please complete the form again.",
  failed: `Your enquiry was not sent. Please call ${business.phoneDisplay} or email ${business.emails[0]}.`,
};

export default async function RequestQuotePage({ searchParams }: PageProps<"/request-quote">) {
  const query = await searchParams;
  const one = (key: string) => clean([query[key]].flat()[0]);
  const type = isEnquiryType(one("type")) ? (one("type") as (typeof tabs)[number]["type"]) : "service";
  const product = type === "parts" ? await getProductById(one("product")).catch(() => undefined) : undefined;
  const result = results[one("result") as keyof typeof results];
  return (
    <>
      <PageHeader crumbs={[{ name: "Request a Quote", path: "/request-quote" }]} title="Request a quote" lead="Tell us about the equipment, part or project. The more exact the details, the fewer questions we need to ask." />
      <section className="section bg-navy">
        <div className="wrap grid gap-12 lg:grid-cols-[1.8fr_1fr] lg:gap-16">
          <div className="min-w-0">
            {result && <p role="status" className="mb-6 cut-sm border border-mint bg-navy-deep p-4 font-semibold">{result}</p>}
            <nav aria-label="Type of enquiry" className="mb-5">
              <ul className="grid grid-cols-3 gap-1 cut border border-navy-line bg-navy-deep p-1">
                {tabs.map((t) => (
                  <li key={t.type}>
                    <Link href={t.type === "service" ? "/request-quote" : `/request-quote?type=${t.type}`} scroll={false} aria-current={t.type === type ? "page" : undefined} className={`flex min-h-12 items-center justify-center cut-sm px-2 text-center leading-tight font-semibold ${t.type === type ? "cut-sm bg-mint text-navy-deep" : "hover:bg-navy-soft"}`}>{t.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <EnquiryForm
              type={type}
              services={enquiryServices}
              service={getEnquiryService(one("service"))?.slug}
              details={([query.details].flat()[0] ?? "").slice(0, 1000)}
              part={one("part").slice(0, 80)}
              product={product && { id: product.id, name: product.name, partNumber: product.partNumber || product.name }}
              phone={business.phoneDisplay}
            />
          </div>
          <aside>
            <h2 className="text-2xl">Prefer to talk?</h2>
            <p className="mt-4"><a href={business.phoneHref} className="link py-1 text-lg">{business.phoneDisplay}</a></p>
            <p className="mt-2"><a href={business.whatsappHref} target="_blank" rel="noopener noreferrer" className="link py-1">WhatsApp {business.whatsappDisplay}<span className="sr-only"> (opens in a new tab)</span></a></p>
            {business.emails.map((e) => <p key={e} className="mt-2"><a href={`mailto:${e}`} className="link py-1 break-all">{e}</a></p>)}
            <h2 className="mt-10 text-2xl">Photos and drawings</h2>
            <p className="mt-4 text-pale">Send your enquiry first, then email any nameplate photos, drawings or part lists to {business.emails[0]} with your reference number.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
