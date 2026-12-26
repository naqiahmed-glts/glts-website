import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { CheckList, EnquiryBand, JsonLd, PageHeader, Steps } from "@/components/ui";
import { business } from "@/content/business";
import { getCategory } from "@/content/categories";
import { getService, services } from "@/content/services";
import type { ChillerPart } from "@/lib/chiller-geometry";
import { absolute, BUSINESS_ID, pageMeta } from "@/lib/seo";

/** Services about one component light it up in the header model; the others show the whole machine. */
const litPart: Record<string, ChillerPart> = {
  "compressor-overhauling": "compressor",
  "heat-exchanger-descaling": "condenser",
  "industrial-chiller-oem-parts": "controls",
};

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/services/[slug]">) {
  const s = getService((await params).slug);
  return s ? pageMeta({ title: s.metaTitle, description: s.metaDescription, path: `/services/${s.slug}` }) : {};
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const path = `/services/${s.slug}`;
  const quote = s.slug === "industrial-chiller-oem-parts" ? "/request-quote?type=parts" : s.slug === "hvac-mep-projects" ? "/request-quote?type=project" : `/request-quote?service=${s.slug}`;
  return (
    <>
      <JsonLd graph={[{ "@type": "Service", "@id": absolute(`${path}#service`), name: s.name, description: s.metaDescription, url: absolute(path), provider: { "@type": "HVACBusiness", "@id": BUSINESS_ID, name: business.name } }]} />
      <PageHeader crumbs={[{ name: "Services", path: "/services" }, { name: s.name, path }]} title={s.h1} lead={s.lead} model={{ focus: litPart[s.slug] }}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href={quote} className="btn btn-primary">Request a Quote</Link>
          <a href={business.phoneHref} className="btn btn-outline"><Icon name="phone" /> {business.phoneDisplay}</a>
        </div>
      </PageHeader>

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2>What the work covers</h2>
            <dl className="mt-8 border-t border-navy-line">
              {s.scope.map((item) => (
                <div key={item.title} className="border-b border-navy-line py-5">
                  <dt className="text-lg font-semibold">{item.title}</dt>
                  <dd className="mt-1 text-pale">{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Image src={s.image} alt={s.imageAlt} sizes="(min-width: 1024px) 36rem, 92vw" className="cut w-full self-start lg:sticky lg:top-28" />
        </div>
      </section>

      <section className="section bg-navy">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2>Typical equipment</h2>
            <table className="mt-6 w-full overflow-hidden cut border border-navy-line bg-navy-deep text-left">
              <tbody>
                {s.equipment.map((e) => (
                  <tr key={e.label} className="border-b border-navy-line last:border-0">
                    <th scope="row" className="w-2/5 px-4 py-3.5 align-top font-semibold">{e.label}</th>
                    <td className="px-4 py-3.5">{e.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-pale">{s.equipmentNote}</p>
          </div>
          <div>
            <h2 className="mb-6">Practical benefits</h2>
            <CheckList items={s.benefits} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="mb-10">From enquiry to completion</h2>
          <Steps steps={s.process.map((text) => ({ text }))} />
          <div className="mt-14 grid gap-8 cut border border-navy-line p-6 md:p-8 lg:grid-cols-[1fr_1.4fr_auto] lg:items-center lg:gap-12">
            <h2 className="text-2xl">What to include in your request</h2>
            <CheckList items={s.tellUs} />
            <Link href={quote} className="btn btn-primary">Start your request</Link>
          </div>
        </div>
      </section>

      <section className="section bg-navy">
        <div className="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <h2>Common questions</h2>
            <div className="mt-6 border-t border-navy-line">
              {s.faqs.map((f) => (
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
          <div className="grid content-start gap-8">
            <div>
              <h2 className="text-xl">Related services</h2>
              <ul className="mt-3">
                {s.relatedServices.map((slug) => <li key={slug}><Link className="link inline-block py-1.5" href={`/services/${slug}`}>{getService(slug)?.name}</Link></li>)}
              </ul>
            </div>
            <div>
              <h2 className="text-xl">Related parts</h2>
              <ul className="mt-3">
                {s.relatedCategories.map((slug) => <li key={slug}><Link className="link inline-block py-1.5" href={`/products/category/${slug}`}>{getCategory(slug)?.name}</Link></li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <EnquiryBand title={`Enquire about ${s.name}`} href={quote} />
    </>
  );
}
