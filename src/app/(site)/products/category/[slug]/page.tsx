import { CategoryPage, categoryPath } from "@/components/category-page";
import { categories, getCategory } from "@/content/categories";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => categories.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/products/category/[slug]">) {
  const c = getCategory((await params).slug);
  return c ? pageMeta({ title: c.metaTitle, description: c.metaDescription, path: categoryPath(c.slug) }) : {};
}

export default async function Page({ params }: PageProps<"/products/category/[slug]">) {
  return <CategoryPage slug={(await params).slug} page={1} />;
}
