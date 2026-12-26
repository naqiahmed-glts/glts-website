import { business } from "@/content/business";

/** Printed on invoices and quotations. The numbers come from GLTS's own invoices of September 2026. */
export const company = {
  name: business.name,
  address: `${business.address.street}, ${business.address.area}, ${business.address.city}`,
  phone: business.phoneInternational,
  email: business.emails[0],
  ntn: "8008082-8",
  strn: "3277876256425",
};
