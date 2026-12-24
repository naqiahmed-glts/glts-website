import "server-only";
import { categories } from "@/content/categories";
import data from "@/content/data/products.json";
import type { CatalogItem } from "./catalog-search";
import { validateCatalog, type Product } from "./catalog-validate";

const all = data as Product[];

const errors = validateCatalog(all, categories.map((c) => c.slug));
if (errors.length) throw new Error(`Catalog data is invalid:\n- ${errors.join("\n- ")}`);

/** Staging only: shows draft records, marked as drafts and noindexed. */
export const catalogPreview = process.env.CATALOG_PREVIEW === "true";

export const publishedProducts = all.filter((p) => p.status === "published");
export const visibleProducts = catalogPreview ? all : publishedProducts;

export const getProduct = (slug: string) => visibleProducts.find((p) => p.slug === slug);
export const getProductById = (id: string) => visibleProducts.find((p) => p.id === id);
export const productsIn = (category: string) => visibleProducts.filter((p) => p.category === category);

export const PAGE_SIZE = 24;
export const pageCount = (category: string) => Math.max(1, Math.ceil(productsIn(category).length / PAGE_SIZE));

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
