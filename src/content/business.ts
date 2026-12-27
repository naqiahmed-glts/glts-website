/** Single source for business identity and contact details (brief, page 2). */
export const SITE_URL = "https://glts.com.pk";

/** Update when page copy changes; used for sitemap lastmod. */
export const CONTENT_UPDATED = "2026-12-27";

export const business = {
  name: "Green Leaf Technical Services",
  shortName: "GLTS",
  tagline: "Improvement. Proficiency. Excellence.",
  phoneDisplay: "(021) 36640037",
  phoneInternational: "+92 21 36640037",
  phoneHref: "tel:+922136640037",
  phoneE164: "+922136640037",
  whatsappDisplay: "+92 344 2513971",
  whatsappHref: "https://wa.me/923442513971",
  whatsappE164: "+923442513971",
  emails: ["info@glts.com.pk", "naqi.ahmed@glts.com.pk"],
  address: {
    street: "Plot SC-07, Office B-9, Cabana Square, Block L",
    area: "North Nazimabad Town",
    city: "Karachi",
    region: "Sindh",
    postalCode: "74700",
    country: "Pakistan",
    countryCode: "PK",
  },
  directionsHref:
    "https://www.google.com/maps/search/?api=1&query=Cabana+Square+Block+L+North+Nazimabad+Karachi",
} as const;

export type Social = { icon: "facebook" | "instagram"; label: string; href: string };
export type Contact = { phoneDisplay: string; phoneHref: string; whatsappDisplay: string; whatsappHref: string; emails: readonly string[]; social?: readonly Social[] };

/** Contact details for the solar page only. Every other page uses the ones above. */
export const solarContact: Contact = {
  phoneDisplay: "+92 329 2261934",
  phoneHref: "tel:+923292261934",
  whatsappDisplay: "+92 329 2261934",
  whatsappHref: "https://wa.me/923292261934",
  emails: ["noman.bari@glts.com.pk"],
  social: [
    { icon: "facebook", label: "Facebook", href: "https://www.facebook.com/p/Green-Leaf-Solar-Services-61560689399503/" },
    { icon: "instagram", label: "Instagram", href: "https://www.instagram.com/green_leafsolar/" },
  ],
};

export const contactFor = (pathname: string): Contact => (pathname === "/solar-services" ? solarContact : business);
// Awaiting GLTS confirmation, so deliberately not published: the brochure's
// second landline and Nazimabad office.

export const processSteps = [
  { title: "Enquiry", text: "Tell us the equipment, model or part number, and where the site is." },
  { title: "Technical review", text: "We check the details and ask for nameplate data or photos if something is unclear." },
  { title: "Quotation", text: "You receive a quotation covering the agreed scope or the parts requested." },
  { title: "Delivery or service", text: "Once you approve it, we arrange the parts or schedule the work with your team." },
];
