import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import CategoryArchiveView, { HUB_PER_PAGE } from "@/components/CategoryArchiveView";
import {
  getCategories,
  getCategoryBySlug,
  getPublishedByCategory,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; num: string }>;
}): Promise<Metadata> {
  const { categoria, num } = await params;
  const cat = getCategoryBySlug(categoria);
  const page = Number(num);
  if (!cat || !Number.isInteger(page) || page < 2) {
    return { title: "Página no encontrada" };
  }
  return {
    title: `${cat.shortName} — Página ${page} | CelularEstable`,
    description: `${cat.metaDescription} (Página ${page}).`,
    alternates: { canonical: `${SITE_URL}/${cat.slug}/page/${page}/` },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ categoria: string; num: string }>;
}) {
  const { categoria, num } = await params;
  const cat = getCategoryBySlug(categoria);
  if (!cat) notFound();

  const page = Number(num);
  if (!Number.isInteger(page) || page < 1) notFound();
  if (page === 1) redirect(`/${cat.slug}/`);

  const articles = getPublishedByCategory(cat.slug);
  const totalPages = Math.max(1, Math.ceil(articles.length / HUB_PER_PAGE));
  if (page > totalPages) redirect(`/${cat.slug}/`);

  return (
    <CategoryArchiveView
      category={cat}
      articles={articles}
      page={page}
      totalPages={totalPages}
      allCategories={getCategories()}
    />
  );
}
