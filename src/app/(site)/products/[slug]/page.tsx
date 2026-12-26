import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/catalog-search";
import { TrackProductView } from "@/components/tracking";
import { EnquiryBand, JsonLd, PageHeader } from "@/components/ui";
import { getCategory } from "@/content/categories";
import { getProduct, getProductById, listVisible, productsIn, toItem } from "@/lib/catalog";
import { absolute, pageMeta } from "@/lib/seo";

// Items added to stock later get their page on the first visit.
export const revalidate = 300;
export const generateStaticParams = async () => (await listVisible()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/products/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const image = p.images[0];
  return pageMeta({
    title: `${p.name} | GLTS`,
    description: `Enquire about ${p.partNumber ? `${p.brand} part ${p.partNumber}`.trim() : p.name}. ${p.shortDescription} Confirm availability and compatibility with GLTS.`,
    path: `/products/${p.slug}`,
    image: image && { url: image.src, width: image.width, height: image.height, alt: image.alt },
    noindex: p.status !== "published",
  });
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const category = getCategory(p.category);
  const quote = `/request-quote?type=parts&product=${p.id}`;
  const picked = (await Promise.all((p.related ?? []).map(getProductById))).filter((r) => r !== undefined);
  const related = (picked.length ? picked : (await productsIn(p.category)).filter((r) => r.id !== p.id)).slice(0, 3);
  const rows: [string, string][] = [
    ...(p.brand ? [["Brand", p.brand] as [string, string]] : []),
    ...(p.partNumber ? [["Part number", p.partNumber] as [string, string]] : []),
    ["Category", category?.name ?? "Other parts"],
    ...(p.specs ?? []).map((s): [string, string] => [s.label, s.unit ? `${s.value} ${s.unit}` : s.value]),
    ...(p.equipment?.length ? [["Equipment", p.equipment.join(", ")] as [string, string]] : []),
    ...(p.condition ? [["Condition", p.condition] as [string, string]] : []),
    ...(p.oemStatus ? [["OEM status", p.oemStatus] as [string, string]] : []),
    ...(p.replacementPart ? [["Replacement part", p.replacementPart] as [string, string]] : []),
    ["Availability", p.availability === "stock" ? "In stock; please confirm before ordering" : p.availability === "confirmed" ? "Confirmed by GLTS; please check before ordering" : "Contact us to confirm"],
  ];
  return (
    <>
      <TrackProductView id={p.id} />
      <JsonLd graph={[{ "@type": "Product", "@id": absolute(`/products/${p.slug}#product`), name: p.name, ...(p.longDescription && { description: p.longDescription }), ...(p.brand && { brand: { "@type": "Brand", name: p.brand } }), ...(p.partNumber && { mpn: p.partNumber }), sku: p.id, ...(category && { category: category.name }), url: absolute(`/products/${p.slug}`), ...(p.images.length ? { image: p.images.map((i) => absolute(i.src)) } : {}) }]} />
      <PageHeader crumbs={[{ name: "Parts Catalog", path: "/products" }, ...(category ? [{ name: category.name, path: `/products/category/${category.slug}` }] : []), { name: p.partNumber || p.name, path: `/products/${p.slug}` }]} title={p.name} lead={p.shortDescription || undefined}>
        {p.status !== "published" && <p className="mt-6 cut-sm border border-mint p-3 font-semibold">Draft preview. This record is not verified and does not appear on the live site.</p>}
      </PageHeader>
      <section className="section">
        <div className={`wrap grid gap-10 lg:gap-16 ${p.images.length ? "lg:grid-cols-2" : ""}`}>
          {p.images.length > 0 && (
            <ul className="grid content-start gap-4">
              {p.images.map((image, i) => <li key={image.src}><Image src={image.src} alt={image.alt} width={image.width} height={image.height} preload={i === 0} sizes="(min-width: 1024px) 36rem, 92vw" className="w-full cut border border-navy-line" /></li>)}
            </ul>
          )}
          <div className="max-w-3xl">
            <h2>Specification</h2>
            <table className="mt-6 w-full text-left">
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label} className="border-b border-navy-line">
                    <th scope="row" className="w-2/5 py-3 pr-4 align-top font-semibold">{label}</th>
                    <td className="py-3 break-words tabular-nums">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {p.longDescription && p.longDescription !== p.shortDescription && <p className="mt-6 whitespace-pre-line text-pale">{p.longDescription}</p>}
            <h3 className="mt-6">Compatibility</h3>
            <p className="mt-2 text-pale">{p.compatibilityNote ?? "Check this part against your equipment model and serial number before ordering. We can help if you include both with your request."}</p>
            {p.datasheet && <p className="mt-4"><a href={p.datasheet} className="link">Open the data sheet</a></p>}
            <Link href={quote} className="btn btn-primary mt-8">Request a quote for this part</Link>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section bg-navy">
          <div className="wrap">
            <h2>Related parts</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <li key={r.id}><ProductCard item={toItem(r)} /></li>)}</ul>
          </div>
        </section>
      )}
      <EnquiryBand title="Need a different part?" href="/request-quote?type=parts" label="Request Parts" />
    </>
  );
}
