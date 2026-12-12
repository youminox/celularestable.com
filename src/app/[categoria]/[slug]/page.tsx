import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getArticleDoc,
  getCategoryBySlug,
  getCategoryMap,
  getPublishedArticles,
  getSynchronizedRelated,
  isArticlePublished,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

// Pre-render Day-1 active articles at build time; vault pages render on-demand via ISR with noindex until releaseAt
export function generateStaticParams() {
  return getPublishedArticles()
    .slice(0, 400)
    .map((a) => ({ categoria: a.category, slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}): Promise<Metadata> {
  const { categoria, slug } = await params;
  const doc = getArticleDoc(categoria, slug);
  if (!doc) return { title: "Artículo no encontrado" };

  const published = isArticlePublished(doc);
  const canonical = `${SITE_URL}${doc.path}`;

  return {
    title: doc.seoTitle || doc.title,
    description: doc.metaDescription,
    alternates: { canonical },
    robots: published ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "article",
      url: canonical,
      title: doc.seoTitle || doc.title,
      description: doc.metaDescription,
      publishedTime: doc.datePublished,
      modifiedTime: doc.dateModified || doc.datePublished,
      ...(doc.image
        ? {
            images: [
              {
                url: `${SITE_URL}${doc.image.src}`,
                width: doc.image.width || 1200,
                height: doc.image.height || 675,
                alt: doc.image.alt,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;
  const doc = getArticleDoc(categoria, slug);
  if (!doc) notFound();

  const category = getCategoryBySlug(doc.category);
  const categoryMap = getCategoryMap();
  const related = getSynchronizedRelated(doc, 6);

  return (
    <ArticleLayout
      doc={doc}
      category={category}
      categoryMap={categoryMap}
      related={related}
    />
  );
}
