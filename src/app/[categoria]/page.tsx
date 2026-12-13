import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryArchiveView, { HUB_PER_PAGE } from "@/components/CategoryArchiveView";
import {
  getCategories,
  getCategoryBySlug,
  getPublishedByCategory,
} from "@/lib/content";
import { OG_DEFAULT_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function generateStaticParams() {
  return getCategories().map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria } = await params;
  const cat = getCategoryBySlug(categoria);
  if (!cat) return { title: "Categoría no encontrada" };
  const canonical = `${SITE_URL}/${cat.slug}/`;
  return {
    title: cat.metaTitle,
    description: cat.metaDescription,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: SITE_NAME,
      url: canonical,
      title: cat.metaTitle,
      description: cat.metaDescription,
      images: [{ url: OG_DEFAULT_IMAGE, width: 1200, height: 630, alt: cat.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: cat.metaTitle,
      description: cat.metaDescription,
      images: [OG_DEFAULT_IMAGE],
    },
  };
}

export default async function CategoryHubPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const cat = getCategoryBySlug(categoria);
  if (!cat) notFound();

  const articles = getPublishedByCategory(cat.slug);
  const totalPages = Math.max(1, Math.ceil(articles.length / HUB_PER_PAGE));

  return (
    <CategoryArchiveView
      category={cat}
      articles={articles}
      page={1}
      totalPages={totalPages}
      allCategories={getCategories()}
    />
  );
}
