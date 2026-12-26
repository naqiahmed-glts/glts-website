import "server-only";
import { cache } from "react";
import { categories } from "@/content/categories";
import data from "@/content/data/products.json";
import type { CatalogItem } from "./catalog-search";
import { validateCatalog, type Product } from "./catalog-validate";
import { connect } from "./supabase";

const all = data as Product[];

const errors = validateCatalog(all, categories.map((c) => c.slug));
if (errors.length) throw new Error(`Catalog data is invalid:\n- ${errors.join("\n- ")}`);

/** Staging only: shows draft records, marked as drafts and noindexed. */
export const catalogPreview = process.env.CATALOG_PREVIEW === "true";

const COLUMNS = "id,slug,name,brand,part_number,category,description,photo,photo_width,photo_height,on_hand,created_at";
type StockRow = { id: string; slug: string; name: string; brand: string | null; part_number: string | null; category: string | null; description: string | null; photo: string | null; photo_width: number | null; photo_height: number | null; on_hand: number; created_at: string };

/** Turns a stock item into a catalog record. Quantities, prices, shelves and notes are never read here. */
function fromStock(r: StockRow): Product {
  const text = r.description?.trim() ?? "";
  const first = text.split("\n")[0];
  return {
    id: r.id, slug: r.slug, name: r.name, brand: r.brand ?? "", partNumber: r.part_number ?? "", category: r.category ?? "",
    shortDescription: first.length > 160 ? `${first.slice(0, 157).trimEnd()}…` : first,
    longDescription: text, status: "published", source: "GLTS stock", verifiedOn: r.created_at.slice(0, 10),
    images: r.photo ? [{ src: `/product-photos/${r.photo}`, alt: r.name, width: r.photo_width!, height: r.photo_height! }] : [],
    availability: r.on_hand > 0 ? "stock" : "enquiry",
  };
}

async function stockProducts(): Promise<Product[]> {
  const db = connect({ cached: true });
  if (!db) return [];
  const rows: StockRow[] = [];
  for (;;) {
    const { data, error } = await db.from("product_stock").select(COLUMNS).eq("on_website", true).eq("active", true).order("name").order("id").range(rows.length, rows.length + 999);
    if (error) {
      if (error.code === "PGRST205") return []; // supabase/stock.sql has not been run
      console.error(`Catalog could not read stock (${error.code || "no response"})`);
      // A build goes on without stock. Later, failing keeps the last good page instead of showing an empty one.
      if (process.env.NEXT_PHASE === "phase-production-build") return [];
      throw new Error("Catalog could not read stock");
    }
    rows.push(...(data as StockRow[]));
    if (data.length < 1000) return rows.map(fromStock);
  }
}

/** Items on the website from GLTS's stock, then those from products.json. Read once per request. */
export const listPublished = cache(async () => {
  const stock = await stockProducts();
  const slugs = new Set(stock.map((p) => p.slug));
  return [...stock, ...all.filter((p) => p.status === "published" && !slugs.has(p.slug))];
});
export const listVisible = cache(async () => (catalogPreview ? [...(await listPublished()), ...all.filter((p) => p.status !== "published")] : listPublished()));

export const getProduct = async (slug: string) => (await listVisible()).find((p) => p.slug === slug);
export const getProductById = async (id: string) => (id ? (await listVisible()).find((p) => p.id === id) : undefined);
export const productsIn = async (category: string) => (await listVisible()).filter((p) => p.category === category);

export const PAGE_SIZE = 24;
export const pageCount = async (category: string) => Math.max(1, Math.ceil((await productsIn(category)).length / PAGE_SIZE));

export const toItem = (p: Product): CatalogItem => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  brand: p.brand,
  partNumber: p.partNumber,
  category: p.category,
  shortDescription: p.shortDescription,
  availability: p.availability,
  equipment: p.equipment ?? [],
  aliases: p.aliases ?? [],
  image: p.images[0] ?? null,
});
