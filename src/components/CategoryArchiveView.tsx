import Link from "next/link";
import type { ArticleIndexEntry, Category } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import Header from "./Header";
import Footer from "./Footer";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import ArticleCard from "./ArticleCard";
import AdSlot from "./AdSlot";

export const HUB_PER_PAGE = 30;

export default function CategoryArchiveView({
  category,
  articles,
  page,
  totalPages,
  allCategories,
}: {
  category: Category;
  articles: ArticleIndexEntry[];
  page: number;
  totalPages: number;
  allCategories: Category[];
}) {
  const start = (page - 1) * HUB_PER_PAGE;
  const pageItems = articles.slice(start, start + HUB_PER_PAGE);
  const baseHref = `/${category.slug}/`;
  const pageUrl = page === 1 ? `${SITE_URL}${baseHref}` : `${SITE_URL}${baseHref}page/${page}/`;

  return (
    <>
      <Header variant="dark" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": `${pageUrl}#collection`,
          url: pageUrl,
          name: category.name,
          description: category.description,
          inLanguage: "es",
        }}
      />

      <main className="pb-20">
        <section className="relative overflow-hidden bg-[#070b14] py-14 text-white">
          <div className="hero-grid opacity-60" />
          <div className="wrap relative">
            <div className="[&_nav]:text-slate-400 [&_a:hover]:text-cyan-300 [&_span[aria-current]]:text-slate-200">
              <Breadcrumbs
                items={
                  page === 1
                    ? [{ name: "Inicio", href: "/" }, { name: category.name }]
                    : [
                        { name: "Inicio", href: "/" },
                        { name: category.name, href: baseHref },
                        { name: `Página ${page}` },
                      ]
                }
              />
            </div>
            <span className="eyebrow !text-cyan-400">Silo Especializado</span>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold leading-tight">
              {category.name}
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-300 leading-relaxed">
              {category.description}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-bold text-slate-300">
              <span className="rounded-full bg-white/10 px-3 py-1">
                {articles.length} guías activas
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1">
                Página {page} de {totalPages}
              </span>
            </div>
          </div>
        </section>

        <section className="wrap pt-10">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((a) => (
              <ArticleCard key={a.path} article={a} category={category} />
            ))}
          </div>

          <AdSlot variant="adaptable" className="mt-8" />

          {totalPages > 1 && (
            <nav
              aria-label="Paginación de categoría"
              className="mt-12 flex flex-wrap items-center justify-center gap-2"
            >
              {page > 1 && (
                <Link
                  href={page === 2 ? baseHref : `${baseHref}page/${page - 1}/`}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:border-cyan-500"
                >
                  ← Anterior
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((n) => (
                <Link
                  key={n}
                  href={n === 1 ? baseHref : `${baseHref}page/${n}/`}
                  aria-current={n === page ? "page" : undefined}
                  className={`rounded-xl px-3.5 py-2 text-sm font-bold ${
                    n === page
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-cyan-500"
                  }`}
                >
                  {n}
                </Link>
              ))}
              {page < totalPages && (
                <Link
                  href={`${baseHref}page/${page + 1}/`}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:border-cyan-500"
                >
                  Siguiente →
                </Link>
              )}
            </nav>
          )}

          {/* Cross-Silo Links */}
          <div className="mt-16 border-t border-slate-200 pt-10">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Explora otros silos de estabilización y video móvil
            </h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {allCategories
                .filter((c) => c.slug !== category.slug)
                .map((c) => (
                  <Link
                    key={c.slug}
                    href={`/${c.slug}/`}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-cyan-500 hover:text-cyan-800"
                  >
                    {c.shortName}
                  </Link>
                ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
