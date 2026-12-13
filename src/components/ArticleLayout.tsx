import Image from "next/image";
import Link from "next/link";
import type { ArticleDoc, ArticleIndexEntry, Category } from "@/lib/content";
import { formatDateEs } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import Header from "./Header";
import Footer from "./Footer";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import ReadingProgress from "./ReadingProgress";
import ComparisonTable from "./ComparisonTable";
import AmazonBox from "./AmazonBox";
import ArticleCard from "./ArticleCard";
import AdSlot from "./AdSlot";

export default function ArticleLayout({
  doc,
  category,
  categoryMap,
  related,
}: {
  doc: ArticleDoc;
  category?: Category;
  categoryMap: Record<string, Category>;
  related: ArticleIndexEntry[];
}) {
  const catName = category?.name || doc.category;
  const catHref = `/${doc.category}/`;
  const canonicalUrl = `${SITE_URL}${doc.path}`;
  const displayDate = formatDateEs(doc.dateModified || doc.datePublished);
  const isTransactional = doc.type === "transactional";

  const tocItems =
    doc.toc && doc.toc.length > 0
      ? doc.toc
      : [...doc.html.matchAll(/<h2[^>]*id=["']([^"']+)["'][^>]*>([\s\S]*?)<\/h2>/gi)].map(
          (m) => ({
            id: m[1],
            text: m[2].replace(/<[^>]+>/g, "").trim(),
          })
        );

  // Clean JSON-LD Schema Graph (no fake AggregateRating!)
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      headline: doc.title,
      description: doc.metaDescription,
      datePublished: doc.datePublished,
      dateModified: doc.dateModified || doc.datePublished,
      inLanguage: "es",
      mainEntityOfPage: canonicalUrl,
      author: {
        "@type": "Organization",
        name: `Equipo Editorial de ${SITE_NAME}`,
        url: `${SITE_URL}/sobre-nosotros/`,
      },
      publisher: { "@id": `${SITE_URL}/#org` },
      ...(doc.image
        ? {
            image: {
              "@type": "ImageObject",
              url: `${SITE_URL}${doc.image.src}`,
              width: doc.image.width || 1200,
              height: doc.image.height || 675,
            },
          }
        : {}),
    },
  ];

  if (doc.faqs && doc.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      mainEntity: doc.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a,
        },
      })),
    });
  }

  if (isTransactional && doc.products && doc.products.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${canonicalUrl}#productos`,
      name: doc.title,
      numberOfItems: doc.products.length,
      itemListElement: doc.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <Header variant="light" />
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />

      <main className="pb-20">
        {/* Dual Editorial Header: Variant A (with verified WebP) vs Variant B (strong typographic editorial banner) */}
        {doc.image ? (
          <section className="border-b border-slate-200 bg-white pt-8 pb-10">
            <div className="wrap max-w-4xl">
              <Breadcrumbs
                items={[
                  { name: "Inicio", href: "/" },
                  { name: catName, href: catHref },
                  { name: doc.title },
                ]}
              />
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <Link
                  href={catHref}
                  className="rounded-full bg-cyan-50 px-3 py-1 text-cyan-800 border border-cyan-200"
                >
                  {category?.shortName || doc.category}
                </Link>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-900">
                  Comparativa Técnica
                </span>
                <span className="text-slate-500">Actualizado: {displayDate}</span>
                <span className="text-slate-400">· {doc.readTime} de lectura</span>
              </div>
              <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.1] text-slate-950">
                {doc.title}
              </h1>
              <figure className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 shadow-lg">
                <Image
                  src={doc.image.src}
                  alt={doc.image.alt}
                  width={doc.image.width || 1200}
                  height={doc.image.height || 675}
                  priority
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className="h-auto w-full object-cover"
                />
                <figcaption className="bg-slate-950 px-4 py-2.5 text-xs text-slate-300">
                  {doc.image.alt}
                </figcaption>
              </figure>
            </div>
          </section>
        ) : (
          <section className="relative overflow-hidden border-b border-slate-800 bg-[#070b14] py-12 text-white">
            <div className="hero-grid opacity-60" />
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="wrap relative max-w-4xl">
              <div className="[&_nav]:text-slate-400 [&_a:hover]:text-cyan-300 [&_span[aria-current]]:text-slate-200">
                <Breadcrumbs
                  items={[
                    { name: "Inicio", href: "/" },
                    { name: catName, href: catHref },
                    { name: doc.title },
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <Link
                  href={catHref}
                  className="rounded-full bg-cyan-500/15 px-3 py-1 text-cyan-300 border border-cyan-400/30"
                >
                  {category?.shortName || doc.category}
                </Link>
                <span className="rounded-full bg-white/10 px-3 py-1 text-amber-300">
                  {isTransactional ? "Guía de Compra y Análisis" : "Guía Técnica Editorial"}
                </span>
                <span className="text-slate-300">Actualizado: {displayDate}</span>
                <span className="text-slate-400">· {doc.readTime} · {doc.words} palabras</span>
              </div>
              <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.1] text-white">
                {doc.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base text-slate-300 leading-relaxed">
                {doc.metaDescription}
              </p>
            </div>
          </section>
        )}

        {/* Main Editorial Content */}
        <article className="wrap max-w-4xl pt-8">
          {/* Quick Summary / Verdict Box (Featured Snippet + Retention) */}
          <aside
            aria-label="Veredicto rápido y puntos clave"
            className="rounded-3xl border border-cyan-200/80 bg-gradient-to-br from-cyan-50/70 via-white to-slate-50 p-6 shadow-2xs"
          >
            <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-800">
              {isTransactional ? "Veredicto Rápido" : "Respuesta Directa y Puntos Clave"}
            </p>
            <p className="mt-2.5 text-base font-medium leading-relaxed text-slate-800">
              {doc.quickAnswer}
            </p>
            {doc.keyPoints && doc.keyPoints.length > 0 && (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2 text-sm text-slate-700">
                {doc.keyPoints.map((kp) => (
                  <li key={kp} className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-600" />
                    <span>{kp}</span>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          {/* Table of Contents */}
          {tocItems.length >= 2 && (
            <nav
              aria-label="Tabla de contenidos"
              className="mt-7 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <p className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
                Contenido de esta guía
              </p>
              <ol className="mt-3 grid gap-1.5 sm:grid-cols-2 text-sm">
                {tocItems.map((t, i) => (
                  <li key={t.id}>
                    <a
                      href={`#${t.id}`}
                      className="inline-flex items-baseline gap-2 text-slate-700 hover:text-cyan-700 font-medium"
                    >
                      <span className="text-xs font-extrabold text-cyan-600">
                        {String(i + 1).padStart(2, "0")}.
                      </span>
                      <span>{t.text}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Verified AdSense In-Article Slot (5970091293, lazy IntersectionObserver, CLS=0) */}
          <AdSlot variant="in-article" />

          {/* Top Comparison Table for Transactional Guides */}
          {isTransactional && doc.comparison && <ComparisonTable comparison={doc.comparison} />}

          {/* Article Body HTML */}
          <div
            className="prose-article mt-6"
            dangerouslySetInnerHTML={{ __html: doc.html }}
          />

          {/* Amazon Product Cards (Full 4-6 products on transactional, contextual on informational) */}
          {doc.products && doc.products.length > 0 && (
            <AmazonBox
              products={doc.products}
              compact={!isTransactional}
              title={
                isTransactional
                  ? "Análisis detallado de los modelos recomendados"
                  : "Equipamiento compatible recomendado en Amazon"
              }
            />
          )}

          {/* Verified AdSense Adaptable Slot (5366266691, lazy IntersectionObserver, CLS=0) */}
          <AdSlot variant="adaptable" />

          {/* Collapsible FAQs */}
          {doc.faqs && doc.faqs.length > 0 && (
            <section className="mt-12" aria-labelledby="preguntas-frecuentes">
              <h2
                id="preguntas-frecuentes"
                className="font-display text-2xl font-extrabold text-slate-950"
              >
                Preguntas frecuentes
              </h2>
              <div className="mt-4 space-y-3">
                {doc.faqs.map((f, idx) => (
                  <details
                    key={idx}
                    open={idx === 0}
                    className="group rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-slate-900">
                      <span>{f.q}</span>
                      <span className="text-cyan-600 transition-transform group-open:rotate-45 text-xl leading-none">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-slate-700">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* E-E-A-T Editorial Author Box */}
          <aside className="mt-12 rounded-3xl border border-slate-200 bg-slate-50 p-6 flex flex-col sm:flex-row items-start gap-5">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-slate-900 text-cyan-400 font-display text-xl font-extrabold">
              CE
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-800">
                Equipo Técnico Editorial · {SITE_NAME}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                Cada guía de CelularEstable evalúa datos reales de carga útil (payload en gramos
                con funda y accesorios), torque de motores brushless, autonomía efectiva y paridad
                de funciones entre iPhone y Android.{" "}
                <Link
                  href="/sobre-nosotros/"
                  className="font-bold text-cyan-800 underline hover:text-cyan-600"
                >
                  Conoce nuestra metodología de pruebas →
                </Link>
              </p>
            </div>
          </aside>

          {/* Synchronized Related Articles (0 future vault leaks) */}
          {related && related.length > 0 && (
            <section className="mt-14 border-t border-slate-200 pt-10">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">Sigue explorando</p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-950">
                    Guías relacionadas de {category?.shortName || doc.category}
                  </h2>
                </div>
                <Link
                  href={catHref}
                  className="text-sm font-bold text-cyan-700 hover:underline shrink-0"
                >
                  Ver todo el silo →
                </Link>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <ArticleCard
                    key={r.path}
                    article={r}
                    category={categoryMap[r.category]}
                  />
                ))}
              </div>
            </section>
          )}
        </article>
      </main>

      <Footer />
    </>
  );
}
