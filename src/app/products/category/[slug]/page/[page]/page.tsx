import { CategoryPage, categoryPath } from "@/components/category-page";
import { categories, getCategory } from "@/content/categories";
import { pageCount } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

type Props = PageProps<"/products/category/[slug]/page/[page]">;

// Page 1 lives at the category URL, so only pages 2 and up exist here.
export const dynamicParams = false;
export const generateStaticParams = () =>
  categories.flatMap(({ slug }) => Array.from({ length: pageCount(slug) - 1 }, (_, i) => ({ slug, page: String(i + 2) })));

export async function generateMetadata({ params }: Props) {
  const { slug, page } = await params;
  const c = getCategory(slug);
  return c ? pageMeta({ title: `${c.name}, page ${page} | GLTS`, description: `Page ${page} of listed ${c.name.toLowerCase()}. ${c.metaDescription}`, path: categoryPath(slug, Number(page)) }) : {};
}

export default async function Page({ params }: Props) {
  const { slug, page } = await params;
  return <CategoryPage slug={slug} page={Number(page)} />;
}
