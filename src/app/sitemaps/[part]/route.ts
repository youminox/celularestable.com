import { getCategories, getPublishedArticles, getPublishedByCategory, getTodayIso } from "@/lib/content";
import { HUB_PER_PAGE } from "@/components/CategoryArchiveView";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

const PER_SITEMAP = 500;

function renderUrlset(items: { loc: string; lastmod: string }[]) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items
  .map(
    (it) =>
      `  <url>\n    <loc>${it.loc}</loc>\n    <lastmod>${it.lastmod}</lastmod>\n  </url>`
  )
  .join("\n")}
</urlset>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ part: string }> }
) {
  const { part } = await context.params;
  const today = getTodayIso();

  if (part === "pages.xml") {
    const pages = [
      "/",
      "/sobre-nosotros/",
      "/carlos-eden-lingan-borja/",
      "/contacto/",
      "/aviso-legal/",
      "/politica-de-privacidad/",
      "/politica-de-cookies/",
      "/terminos-y-condiciones/",
      "/aviso-afiliados-amazon/",
    ];
    return renderUrlset(pages.map((p) => ({ loc: `${SITE_URL}${p}`, lastmod: today })));
  }

  if (part === "hubs.xml") {
    const items: { loc: string; lastmod: string }[] = [];
    for (const c of getCategories()) {
      const catArticles = getPublishedByCategory(c.slug, today);
      items.push({ loc: `${SITE_URL}/${c.slug}/`, lastmod: today });
      const pages = Math.ceil(catArticles.length / HUB_PER_PAGE);
      for (let p = 2; p <= pages; p++) {
        items.push({ loc: `${SITE_URL}/${c.slug}/page/${p}/`, lastmod: today });
      }
    }
    return renderUrlset(items);
  }

  const m = part.match(/^articles-(\d+)\.xml$/);
  if (m) {
    const idx = Number(m[1]) - 1;
    const published = getPublishedArticles(today);
    const slice = published.slice(idx * PER_SITEMAP, (idx + 1) * PER_SITEMAP);
    return renderUrlset(
      slice.map((a) => ({
        loc: `${SITE_URL}${a.path}`,
        lastmod: (a.seoStatus === "vault" ? a.releaseAt : a.dateModified || a.datePublished).slice(0, 10),
      }))
    );
  }

  return new Response("Not Found", { status: 404 });
}
