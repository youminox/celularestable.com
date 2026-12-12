import { getPublishedArticles, getTodayIso } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

const PER_SITEMAP = 500;

export async function GET() {
  const today = getTodayIso();
  const published = getPublishedArticles(today);
  const articleChunks = Math.max(1, Math.ceil(published.length / PER_SITEMAP));

  const urls = [
    `${SITE_URL}/sitemaps/pages.xml`,
    `${SITE_URL}/sitemaps/hubs.xml`,
    ...Array.from({ length: articleChunks }, (_, i) => `${SITE_URL}/sitemaps/articles-${i + 1}.xml`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <sitemap>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n  </sitemap>`).join("\n")}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
