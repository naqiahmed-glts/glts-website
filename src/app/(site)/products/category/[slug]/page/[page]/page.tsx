import { notFound } from "next/navigation";
import { CategoryPage, categoryPath } from "@/components/category-page";
import { categories, getCategory } from "@/content/categories";
import { pageCount } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

type Props = PageProps<"/products/category/[slug]/page/[page]">;

// Page 1 lives at the category URL, so only pages 2 and up exist here.
export const revalidate = 300;
export const generateStaticParams = async () =>
  (await Promise.all(categories.map(async ({ slug }) => Array.from({ length: (await pageCount(slug)) - 1 }, (_, i) => ({ slug, page: String(i + 2) }))))).flat();

export async function generateMetadata({ params }: Props) {
  const { slug, page } = await params;
  const c = getCategory(slug);
  return c ? pageMeta({ title: `${c.name}, page ${page} | GLTS`, description: `Page ${page} of listed ${c.name.toLowerCase()}. ${c.metaDescription}`, path: categoryPath(slug, Number(page)) }) : {};
}

export default async function Page({ params }: Props) {
  const { slug, page } = await params;
  if (!/^([2-9]|[1-9]\d{1,2})$/.test(page)) notFound();
  return <CategoryPage slug={slug} page={Number(page)} />;
}
