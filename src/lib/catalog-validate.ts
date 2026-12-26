/** Catalog record types and rules. No runtime imports, so scripts can use it directly. */
export type Product = {
  /** Permanent ID used by quote requests. Never change or reuse it. */
  id: string;
  slug: string;
  name: string;
  brand: string;
  partNumber: string;
  category: string;
  shortDescription: string;
  longDescription: string;
  /** Only "published" records appear on the site. */
  status: "draft" | "published";
  /** Where the facts were checked. Internal; not shown on the site. */
  source: string;
  /** Date the facts were checked, YYYY-MM-DD. Required to publish. */
  verifiedOn: string | null;
  images: { src: string; alt: string; width: number; height: number }[];
  /** "stock" comes only from the stock records in the CRM, never from products.json. */
  availability: "enquiry" | "confirmed" | "stock";
  equipment?: string[];
  specs?: { label: string; value: string; unit?: string }[];
  aliases?: string[];
  /** Verified replacement part number. */
  replacementPart?: string;
  oemStatus?: string;
  condition?: string;
  compatibilityNote?: string;
  datasheet?: string;
  /** IDs of related products. */
  related?: string[];
};

export const normalizePart = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function validateCatalog(
  products: Product[],
  categorySlugs: string[],
  fileExists: (publicPath: string) => boolean = () => true,
): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const parts = new Map<string, string>();

  products.forEach((p, index) => {
    const fail = (message: string) => errors.push(`${p.id || `record ${index + 1}`}: ${message}`);

    for (const field of ["id", "slug", "name", "brand", "partNumber", "category", "shortDescription", "longDescription", "source"] as const) {
      if (typeof p[field] !== "string" || !p[field].trim()) fail(`"${field}" is missing`);
    }
    if (p.status !== "draft" && p.status !== "published") fail(`"status" must be draft or published`);
    if (p.availability !== "enquiry" && p.availability !== "confirmed") fail(`"availability" must be enquiry or confirmed`);
    if (p.slug && !SLUG.test(p.slug)) fail(`"slug" may only use lowercase letters, numbers and single hyphens`);
    if (p.slug === "category") fail(`"slug" cannot be "category"`);
    if (p.category && !categorySlugs.includes(p.category)) fail(`unknown category "${p.category}"`);

    if (ids.has(p.id)) fail("duplicate id");
    ids.add(p.id);
    if (slugs.has(p.slug)) fail(`duplicate slug "${p.slug}"`);
    slugs.add(p.slug);

    const key = `${(p.brand ?? "").toLowerCase()}|${normalizePart(p.partNumber ?? "")}`;
    if (parts.has(key)) fail(`duplicate part number, already used by ${parts.get(key)}`);
    parts.set(key, p.id);

    if (!Array.isArray(p.images)) fail(`"images" must be a list`);
    for (const image of p.images ?? []) {
      if (!image.src?.startsWith("/images/")) fail(`image path "${image.src}" must start with /images/`);
      else if (!fileExists(image.src)) fail(`image file not found: public${image.src}`);
      if (!image.alt?.trim()) fail(`image "${image.src}" needs alt text`);
      if (!(image.width > 0) || !(image.height > 0)) fail(`image "${image.src}" needs width and height`);
    }

    if (p.status === "published") {
      if (!p.verifiedOn || !DATE.test(p.verifiedOn) || Number.isNaN(Date.parse(p.verifiedOn))) {
        fail(`published records need "verifiedOn" as YYYY-MM-DD`);
      }
      if (!p.images?.length) fail("published records need at least one image");
    }
  });

  for (const p of products) {
    for (const id of p.related ?? []) if (!ids.has(id)) errors.push(`${p.id}: related id "${id}" does not exist`);
  }
  return errors;
}
