import { normalizePart, type Product } from "./catalog-validate";

/** The public fields the search needs. Internal fields never reach the browser. */
export type CatalogItem = Pick<
  Product,
  "id" | "slug" | "name" | "brand" | "partNumber" | "category" | "shortDescription" | "availability"
> & { equipment: string[]; aliases: string[]; image: Product["images"][number] | null };

export type CatalogFilters = { brand?: string; category?: string; series?: string; availability?: string };

/** Lower is better; null means no match. Exact part numbers always come first. */
function rank(item: CatalogItem, query: string): number | null {
  const part = normalizePart(query);
  const number = normalizePart(item.partNumber);
  const aliases = item.aliases.map(normalizePart);
  if (part) {
    if (number === part) return 0;
    if (aliases.includes(part)) return 1;
    // Short fragments such as "02" would match almost everything.
    if (part.length >= 3 && /\d/.test(part)) {
      if (number.startsWith(part)) return 2;
      if (number.includes(part) || aliases.some((a) => a.includes(part))) return 3;
    }
  }
  const text = [item.name, item.brand, item.partNumber, item.shortDescription, ...item.equipment, ...item.aliases]
    .join(" ")
    .toLowerCase();
  const compact = normalizePart(text);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = words.every((word) => {
    const w = normalizePart(word);
    return text.includes(word) || (w.length >= 3 && /\d/.test(w) && compact.includes(w));
  });
  return matches ? 4 : null;
}

export function searchCatalog(items: CatalogItem[], query: string, filters: CatalogFilters = {}): CatalogItem[] {
  const filtered = items.filter(
    (i) =>
      (!filters.brand || i.brand === filters.brand) &&
      (!filters.category || i.category === filters.category) &&
      (!filters.series || i.equipment.includes(filters.series)) &&
      (!filters.availability || i.availability === filters.availability),
  );
  const q = query.trim();
  if (!q) return filtered;
  return filtered
    .map((item) => ({ item, score: rank(item, q) }))
    .filter((r): r is { item: CatalogItem; score: number } => r.score !== null)
    .sort((a, b) => a.score - b.score || a.item.name.localeCompare(b.item.name))
    .map((r) => r.item);
}
