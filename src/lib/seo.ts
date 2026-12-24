import type { Metadata } from "next";
import { business, SITE_URL } from "@/content/business";

export const absolute = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);
export const BUSINESS_ID = `${SITE_URL}/#business`;

export function pageMeta(o: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: { url: string; width: number; height: number; alt: string };
  noindex?: boolean;
}): Metadata {
  const url = absolute(o.path);
  const image = o.image ?? { url: "/images/brand/og.png", width: 1200, height: 630, alt: `${business.name} (${business.shortName})` };
  return {
    title: { absolute: o.title },
    description: o.description,
    alternates: { canonical: url },
    openGraph: { title: o.title, description: o.description, url, type: o.type ?? "website", siteName: business.name, locale: "en_PK", images: [image] },
    twitter: { card: "summary_large_image", title: o.title, description: o.description, images: [image.url] },
    ...(o.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export const businessSchema = {
  "@type": "HVACBusiness",
  "@id": BUSINESS_ID,
  name: business.name,
  alternateName: business.shortName,
  url: absolute("/"),
  logo: absolute("/images/brand/glts-logo.png"),
  image: absolute("/images/brand/glts-logo.png"),
  telephone: business.phoneE164,
  email: business.emails[0],
  contactPoint: [
    ...business.emails.map((email) => ({ "@type": "ContactPoint", contactType: "sales", email, telephone: business.phoneE164 })),
    { "@type": "ContactPoint", contactType: "sales", name: "WhatsApp", telephone: business.whatsappE164, url: business.whatsappHref },
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: `${business.address.street}, ${business.address.area}`,
    addressLocality: business.address.city,
    addressRegion: business.address.region,
    postalCode: business.address.postalCode,
    addressCountry: business.address.countryCode,
  },
};

export type Crumb = { name: string; path: string };
export const breadcrumbSchema = (crumbs: Crumb[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absolute(c.path) })),
});
