import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { business, type Contact } from "@/content/business";
import { breadcrumbSchema, type Crumb } from "@/lib/seo";
import type { ChillerPart } from "@/lib/chiller-geometry";
import { ChillerModel } from "./chiller-model";
import { Icon } from "./icons";

export function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

type Picture = { src: StaticImageData; alt: string };

/** Fills the first screen under the header, with the words at the bottom on phones and to the left on desktops. */
export const heroText = "flex min-h-[calc(100svh-4.5rem)] flex-col justify-end pt-48 lg:justify-center lg:pt-14";

/** The tinted picture behind `heroText`. It covers its parent, so on tall phones it is wider than the screen. */
export function HeroPicture({ src, alt }: Picture) {
  return (
    <>
      <Image src={src} alt={alt} fill preload sizes="max(100vw, 178vh)" className="object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-navy-deep from-45% via-navy-deep/80 via-70% to-navy-deep/30 md:from-30% md:via-50% lg:bg-linear-to-r lg:from-navy-deep/95 lg:from-15% lg:via-navy-deep/80 lg:via-50% lg:to-navy-deep/35" />
    </>
  );
}

/** Page opening with breadcrumb; the last crumb is the current page. `model` shows the chiller, optionally lighting one part; `image` fills the first screen behind the title. */
export function PageHeader({ crumbs, title, lead, model, image, children }: { crumbs: Crumb[]; title: string; lead?: string; model?: { focus?: ChillerPart }; image?: Picture; children?: React.ReactNode }) {
  const trail = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <div className="relative overflow-hidden border-b border-navy-line bg-navy">
      <JsonLd graph={[breadcrumbSchema(trail)]} />
      {image && <HeroPicture {...image} />}
      {!model && !image && <div aria-hidden="true" className="tube-sheet absolute inset-y-0 right-0 hidden w-1/2 lg:block" />}
      <div className={`wrap relative pb-14 md:pb-20 ${model ? "lg:min-h-[36rem]" : ""} ${image ? heroText : "pt-6"}`}>
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 text-[0.9375rem] text-pale">
            {trail.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {i < trail.length - 1 ? (
                  <Link href={c.path} className="py-1.5 underline-offset-4 hover:text-white hover:underline">{c.name}</Link>
                ) : (
                  <span aria-current="page" className="py-1.5 text-white">{c.name}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className={`${image ? "mt-4" : "mt-8 md:mt-14"} ${model ? "max-w-3xl lg:max-w-[52%]" : "max-w-3xl"}`}>{title}</h1>
        {lead && <p className="mt-6 max-w-xl text-lg text-pale">{lead}</p>}
        {children}
        {model && <ChillerModel focus={model.focus} className="mt-8 h-64 w-full sm:h-80 lg:absolute lg:inset-y-0 lg:right-4 lg:mt-0 lg:h-full lg:w-[46%]" />}
      </div>
    </div>
  );
}

export function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Icon name="check" className="mt-0.5 size-5 text-mint" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** The steps sit on one pipe, with the flow running in reading order. */
export function Steps({ steps }: { steps: readonly { title?: string; text: string }[] }) {
  return (
    <ol className="grid gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.text}>
          <span aria-hidden="true" className="pipe block h-1" />
          <div className="pt-5 pr-8">
            <span className="font-display text-4xl font-semibold text-mint">{i + 1}</span>
            {s.title && <h3 className="mt-2">{s.title}</h3>}
            <p className={s.title ? "mt-2 text-pale" : "mt-2"}>{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function WhatsAppLink({ className, contact = business }: { className: string; contact?: Contact }) {
  return (
    <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className={className}>
      <Icon name="whatsapp" /> WhatsApp
      <span className="sr-only"> {contact.whatsappDisplay} (opens in a new tab)</span>
    </a>
  );
}

/** Closing call to action used at the end of every content page. */
export function EnquiryBand({
  title = "Tell us what you need",
  text = "Send the equipment details or part number and we will review your enquiry.",
  href = "/request-quote",
  label = "Request a Quote",
  contact = business,
}: { title?: string; text?: string; href?: string; label?: string; contact?: Contact }) {
  return (
    <section className="on-mint bg-mint text-navy-deep">
      <div className="wrap grid gap-8 py-16 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16 lg:py-20">
        <div>
          <h2 className="max-w-3xl">{title}</h2>
          <p className="mt-4 max-w-xl text-lg">{text}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href={href} className="btn btn-dark">{label}</Link>
          <WhatsAppLink className="btn btn-dark-outline" contact={contact} />
          <a href={contact.phoneHref} className="btn btn-dark-outline">
            <Icon name="phone" /> {contact.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Works without JavaScript: submits to the catalog as /products?q=… */
export function PartSearch({ id }: { id: string }) {
  return (
    <form action="/products" role="search" className="w-full">
      <label htmlFor={id} className="font-semibold">Search by part number, brand or description</label>
      <div className="mt-2.5 flex flex-col gap-3 xs:flex-row">
        <input id={id} name="q" type="search" required maxLength={80} autoComplete="off" className="field" />
        <button className="btn btn-primary shrink-0"><Icon name="search" /> Search parts</button>
      </div>
    </form>
  );
}
