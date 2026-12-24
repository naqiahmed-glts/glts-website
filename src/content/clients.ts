import type { StaticImageData } from "next/image";
import chaseValue from "../../public/images/clients/chase-value.png";
import faysalBank from "../../public/images/clients/faysal-bank.png";
import gsk from "../../public/images/clients/gsk.png";
import hotelGalaxy from "../../public/images/clients/hotel-galaxy.png";
import multicaps from "../../public/images/clients/multicaps.png";

/** The 47 entries of GLTS CLIENT LIST.pdf, in supplied order and spelling. */
export const clients: string[] = [
  "Faysal Bank Limited",
  "Ismail Industries (Candy land)",
  "Ismail Industries (Astro Plast)",
  "Chase Up",
  "AGP Limited",
  "Cibex Pharma",
  "Hilton Pharma Ltd.",
  "Deluxe Packages Pvt Ltd.",
  "Healthtek (Pvt.) Ltd.",
  "IFFCO Pakistan (Private) Ltd.",
  "Multicaps",
  "Indus Pharma",
  "Macpac Films Limited",
  "Pfizer Pakistan",
  "Lady Dufferin Hospital",
  "Searle Pharmaceuticals Pakistan Ltd.",
  "SERIOPLAST PAKISTAN (PVT) LTD.",
  "Lucky Core Industries",
  "Razzaque Basit Group Of Companies",
  "Popular Group Of Industries",
  "Matco Foods Limited",
  "AJM Pharma",
  "DHA City",
  "Union Fabrics (Pvt.) Ltd.",
  "Shan Foods Pvt. Ltd.",
  "PharmEvo Private Limited",
  "GlaxoSmithKline Pakistan",
  "ENAR Petroleum Refining Facility",
  "Chase Value",
  "SICPA Inks Pakistan (Private) Limited",
  "OPTP",
  "Kruddson (Private) Limited",
  "Cherat Packaging Limited",
  "SM Denim",
  "SAMI Pharmaceuticals (Pvt.) Ltd.",
  "Hotel Galaxy",
  "Metatex Private Limited",
  "Winner Foods Pvt. Ltd.",
  "Beltexco Private Limited",
  "Rajby Textiles (Pvt.) Limited",
  "PCI Automotive (Pvt.) Ltd.",
  "Mughal Packages Pvt Ltd.",
  "YKK PAKISTAN (PRIVATE) LIMITED",
  "Scilife Pharma (Pvt.) Limited",
  "Dawlance Pvt. Limited",
  "Tufail Chemical Industries Ltd.",
  "Aisha Steel Mills Ltd.",
];

/**
 * Logos from the current GLTS site whose owners are also on the client list.
 * Mezan's logo is in /public but Mezan is not on the list, so it is not shown.
 */
export const clientLogos: { name: string; logo: StaticImageData }[] = [
  { name: "Faysal Bank", logo: faysalBank },
  { name: "GlaxoSmithKline Pakistan", logo: gsk },
  { name: "Multicaps", logo: multicaps },
  { name: "Hotel Galaxy", logo: hotelGalaxy },
  { name: "Chase Value", logo: chaseValue },
];

export const sectors = [
  {
    name: "Industrial",
    text: "Process cooling and plant air conditioning for manufacturing, packaging, textile and food sites.",
    clients: ["Aisha Steel Mills Ltd.", "Cherat Packaging Limited", "Shan Foods Pvt. Ltd."],
  },
  {
    name: "Pharmaceutical",
    text: "Chilled-water and air-conditioning systems that support temperature-controlled production areas.",
    clients: ["Pfizer Pakistan", "GlaxoSmithKline Pakistan", "Hilton Pharma Ltd."],
  },
  {
    name: "Commercial",
    text: "Comfort cooling for banks, retail stores, hotels and other occupied buildings.",
    clients: ["Faysal Bank Limited", "Chase Up", "Hotel Galaxy"],
  },
];
