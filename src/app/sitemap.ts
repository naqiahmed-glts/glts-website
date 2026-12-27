import type { MetadataRoute } from "next";
import { categoryPath } from "@/components/category-page";
import { articles } from "@/content/articles";
import { CONTENT_UPDATED } from "@/content/business";
import { categories } from "@/content/categories";
import { services } from "@/content/services";
import { solar } from "@/content/solar";
import { PAGE_SIZE, listPublished } from "@/lib/catalog";
import { absolute } from "@/lib/seo";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publishedProducts = await listPublished();
  const pages = ["/", "/about", "/services", ...services.map((s) => `/services/${s.slug}`), solar.path, "/products", "/clients", "/projects", "/resources", "/contact", "/request-quote", "/privacy", "/terms"];
  const categoryPages = categories.flatMap(({ slug }) => {
    const count = publishedProducts.filter((p) => p.category === slug).length;
    return Array.from({ length: Math.max(1, Math.ceil(count / PAGE_SIZE)) }, (_, i) => categoryPath(slug, i + 1));
  });
  return [
    ...[...pages, ...categoryPages].map((path) => ({ url: absolute(path), lastModified: CONTENT_UPDATED })),
    ...articles.map((a) => ({ url: absolute(`/resources/${a.slug}`), lastModified: a.updated })),
    ...publishedProducts.map((p) => ({ url: absolute(`/products/${p.slug}`), lastModified: p.verifiedOn! })),
  ];
}
