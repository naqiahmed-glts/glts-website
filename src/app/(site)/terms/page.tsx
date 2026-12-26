import { LegalPage } from "@/components/legal-page";
import { business } from "@/content/business";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Website and Catalog Terms | GLTS",
  description: "Terms for using the Green Leaf Technical Services website and parts catalog, including how quotations, compatibility and brand names are treated.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      name="Terms"
      path="/terms"
      title="Website and catalog terms"
      sections={[
        { heading: "Using this website", text: [`This website describes the services and parts offered by ${business.name}. The information is general and may change without notice.`] },
        { heading: "Quotations", text: ["Sending an enquiry does not place an order or create a contract. Price, availability, scope, delivery and any warranty apply only as stated in a written quotation or agreement from GLTS."] },
        { heading: "Parts and compatibility", text: ["“In stock” on a listing follows our stock records, and items can sell before a page is updated, so confirm with us before relying on it. Other listings are not a statement that an item is in stock. Part numbers can be superseded and equipment can be modified, so compatibility must be checked against the equipment model and serial number before ordering."] },
        { heading: "Brand names", text: ["Manufacturer names, model names and part numbers identify the equipment we work on or the item requested. They belong to their owners. Their use does not mean that GLTS is authorised, certified or endorsed by those manufacturers."] },
        { heading: "Technical guides", text: ["Our guides do not replace the manufacturer’s instructions, a site inspection or qualified advice. Refrigeration and electrical work should be carried out by trained people."] },
        { heading: "Contact", text: [`For questions about these terms, email ${business.emails[0]} or call ${business.phoneDisplay}.`] },
      ]}
    />
  );
}
