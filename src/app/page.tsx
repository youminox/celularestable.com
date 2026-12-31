import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReadingProgress from "@/components/ReadingProgress";
import SplitHeading from "@/components/SplitHeading";
import ArticleCard from "@/components/ArticleCard";
import GimbalSelectorTool from "@/components/GimbalSelectorTool";
import AmazonBox from "@/components/AmazonBox";
import { JsonLd } from "@/components/Breadcrumbs";
import { HOME_STAR_GIMBALS } from "@/lib/amazon";
import {
  getCategories,
  getCategoryMap,
  getFeaturedImageArticles,
  getPublishedArticles,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "CelularEstable | Mejores Gimbals, Estabilizadores y Video Móvil",
  description:
    "Laboratorio independiente de estabilizadores de 3 ejes, trípodes IA 360°, soportes antivibración para moto, rigs y micrófonos para iPhone y Android.",
  alternates: { canonical: `${SITE_URL}/` },
};

const MARQUEE_1 = [
  "Gimbals 3 Ejes Brushless",
  "Payload Real 290–400 g",
  "Seguimiento Facial IA sin App",
  "Apple DockKit 360°",
  "Amortiguador OIS Moto",
  "Jaulas y Filtros ND",
  "Micrófonos Ultraligeros 10 g",
  "Luces LED CRI 95+",
];

const MARQUEE_2 = [
  "DJI Osmo Mobile 7P & 6",
  "Insta360 Flow 2 Pro",
  "Hohem iSteady M6 & V3",
  "Zhiyun Smooth 5S AI",
  "Quad Lock & Peak Design",
  "SmallRig & Ulanzi Rigs",
  "DJI Mic Mini & Lark M2",
  "Regla de Obturación 180°",
];

const HOME_FAQS = [
  {
    q: "¿Qué capacidad de carga (payload) necesito para un iPhone Pro Max o Samsung Galaxy Ultra?",
    a: "Un smartphone grande pesa entre 218 y 235 gramos desnudo. Con funda protectora (+40 g) y un receptor de micrófono o filtro (+25 g), necesitas un estabilizador con al menos 290–300 gramos reales de capacidad o 400 gramos si montas jaula o lentes externos.",
  },
  {
    q: "¿Cuál es la diferencia entre seguimiento IA nativo (sensor magnético / DockKit) y seguimiento por app?",
    a: "El seguimiento por app te obliga a grabar dentro de la aplicación del fabricante, lo que en muchos Android recorta resolución a 1080p o bloquea el gran angular. El seguimiento IA por sensor óptico magnético (Hohem, Zhiyun, DJI OM 7P) o Apple DockKit (Insta360 Flow 2 Pro) funciona directamente con la cámara nativa, TikTok, Instagram o Blackmagic Camera.",
  },
  {
    q: "¿Un soporte de moto rígido puede dañar la cámara de mi celular?",
    a: "Sí. Las vibraciones de alta frecuencia del motor (50 a 200 Hz) pueden descalibrar o romper el sistema de estabilización óptica mecánica (OIS) de iPhone y Android de gama alta. Usa siempre un soporte con módulo amortiguador de elastómeros.",
  },
  {
    q: "¿Por qué vibra o se apaga solo mi estabilizador de celular?",
    a: "En más del 80% de los casos ocurre por encender el gimbal con los seguros de brazo cerrados, superar el peso máximo con fundas pesadas o no equilibrar el smartphone en horizontal con el estabilizador apagado antes de encender los motores.",
  },
];

const TOP_TROUBLESHOOTING_PATHS = [
  "/problemas/por-que-mi-gimbal-no-conecta-con-el-celular/",
  "/guias/comparativa-dji-osmo-vs-zhiyun-smooth/",
  "/problemas/por-que-mi-estabilizador-se-apaga-solo/",
  "/problemas/como-reparar-un-estabilizador-danado/",
  "/guias/mejores-estabilizadores-para-celular/",
  "/usos/como-balancear-un-estabilizador-de-celular/",
];

export default function HomePage() {
  const categories = getCategories();
  const catMap = getCategoryMap();
  const published = getPublishedArticles();
  const featuredImages = getFeaturedImageArticles();

  const countsByCat: Record<string, number> = {};
  for (const a of published) {
    countsByCat[a.category] = (countsByCat[a.category] || 0) + 1;
  }

  const byPath = new Map(published.map((a) => [a.path, a]));
  const topGuides = TOP_TROUBLESHOOTING_PATHS.map((p) => byPath.get(p)).filter(
    (x): x is NonNullable<typeof x> => Boolean(x)
  );

  const featuredCats = categories.filter((c) => c.featured !== false);

  return (
    <>
      <ReadingProgress />
      <Header variant="dark" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${SITE_URL}/#home-faq`,
          mainEntity: HOME_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      <main>
        {/* 1. 60fps Dark Editorial Hero (prunex1.com inspiration) */}
        <section className="relative isolate overflow-hidden bg-[#070b14] pt-16 pb-20 sm:pt-24 sm:pb-28 text-white">
          <div className="hero-grid" />
          <div className="pointer-events-none absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-32 bottom-0 h-[28rem] w-[28rem] rounded-full bg-amber-500/15 blur-3xl" />

          <div className="wrap relative">
            <div className="max-w-3xl">
              <span className="eyebrow !text-cyan-400" data-reveal>
                Laboratorio Técnico de Video Móvil · Español
              </span>
              <SplitHeading
                as="h1"
                text="Graba video fluido sin temblores,"
                accent={{ text: "con datos reales de torque y peso", className: "text-gradient" }}
                className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.06]"
              />
              <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300" data-reveal>
                Comparamos gimbals de 3 ejes, trípodes con seguimiento facial IA, soportes
                antivibración para moto y kits de cine móvil evaluando{" "}
                <strong className="text-white">payload real en gramos</strong>, compatibilidad
                iPhone vs Android y calibración sin relleno.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5" data-reveal>
                <a href="#verificador" className="btn btn-primary" data-magnetic>
                  Calcular compatibilidad de mi celular
                </a>
                <Link href="/guias/mejores-estabilizadores-para-celular/" className="btn btn-glass" data-magnetic>
                  Ver mejores estabilizadores →
                </Link>
              </div>
            </div>

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-reveal>
              {[
                [`${published.length}+`, "Guías técnicas activas", "Actualizadas con modelos vigentes"],
                ["10 Silos", "Ecosistema completo", "Gimbals, IA 360°, Moto, Audio y Rigs"],
                ["20 Fotos", "Análisis visuales reales", "Galería destacada optimizada <100 KB"],
                ["ES / US", "Amazon geolocalizado", "Enlaces verificados España y América"],
              ].map(([num, label, sub]) => (
                <div key={label} className="glass p-5">
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-cyan-400">
                    {num}
                  </p>
                  <p className="mt-1 text-sm font-bold text-white">{label}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Dual Technical Marquee Ribbon */}
        <div className="border-b border-slate-200 bg-white py-4">
          <div className="marquee">
            {[0, 1].map((k) => (
              <div
                key={k}
                className="marquee-track font-display text-base font-bold text-slate-800"
                aria-hidden={k === 1}
              >
                {MARQUEE_1.map((t) => (
                  <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                    <span className="h-2 w-2 rotate-45 bg-cyan-500" />
                    {t}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="marquee reverse mt-2.5" aria-hidden>
            {[0, 1].map((k) => (
              <div
                key={k}
                className="marquee-track text-xs font-bold uppercase tracking-[0.14em] text-slate-500"
              >
                {MARQUEE_2.map((t) => (
                  <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    {t}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 3. Mandatory Featured Gallery of Transactional Articles with Verified Real Photos */}
        {featuredImages.length > 0 && (
          <section className="wrap py-20" aria-labelledby="galeria-destacada">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="eyebrow" data-reveal>
                  Comparativas Destacadas con Fotografía Real
                </span>
                <SplitHeading
                  text="Guías visuales de compra,"
                  accent={{ text: "probadas por categoría", className: "text-cyan-700" }}
                  className="section-title mt-2"
                />
              </div>
              <Link
                href="/guias/"
                className="btn btn-ghost text-xs sm:text-sm"
                data-magnetic
              >
                Explorar todas las comparativas →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredImages.slice(0, 20).map((art, i) => (
                <ArticleCard
                  key={art.path}
                  article={art}
                  category={catMap[art.category]}
                  priority={i < 4}
                />
              ))}
            </div>
          </section>
        )}

        {/* 4. Interactive Gimbal & Payload Compatibility Selector */}
        <section
          id="verificador"
          className="border-y border-slate-200 bg-gradient-to-b from-slate-100/80 to-white py-20 scroll-mt-16"
        >
          <div className="wrap">
            <div className="mb-10 max-w-2xl">
              <span className="eyebrow" data-reveal>
                Herramienta Interactiva Gratuita
              </span>
              <SplitHeading
                text="Verificador de payload y"
                accent={{ text: "compatibilidad de gimbal", className: "text-cyan-700" }}
                className="section-title mt-2"
              />
              <p className="mt-3 text-base text-slate-600" data-reveal>
                Evita motores que vibran o se apagan solos: calcula el peso exacto de tu celular
                con funda, lentes y micrófono para descubrir el torque mínimo que necesitas.
              </p>
            </div>
            <div data-reveal>
              <GimbalSelectorTool />
            </div>
          </div>
        </section>

        {/* 4.5. Star Gimbals Live Amazon Showcase */}
        <section className="wrap py-12" aria-labelledby="vitrina-gimbals-estrella">
          <div className="max-w-2xl">
            <span className="eyebrow" data-reveal>
              Vitrina Técnica en Vivo
            </span>
            <SplitHeading
              text="Los 3 estabilizadores estrella"
              accent={{ text: "recomendados para iPhone y Android", className: "text-cyan-700" }}
              className="section-title mt-2"
            />
          </div>
          <AmazonBox
            products={HOME_STAR_GIMBALS}
            eyebrow="Top 3 Gimbals de 3 Ejes · Amazon Verificado"
            title="Comparativa directa: DJI Osmo Mobile 7P, Insta360 Flow 2 Pro y Zhiyun Smooth 5S AI"
          />
        </section>

        {/* 5. Bento Grid of the 10 Thematic Silos */}
        <section className="wrap py-20">
          <div className="mb-10 max-w-2xl">
            <span className="eyebrow" data-reveal>
              Arquitectura por Especialidad
            </span>
            <SplitHeading
              text="Todo el ecosistema de video móvil,"
              accent={{ text: "ordenado en 10 silos", className: "text-cyan-700" }}
              className="section-title mt-2"
            />
          </div>

          <div className="grid auto-rows-[minmax(185px,auto)] gap-5 md:grid-cols-2 lg:grid-cols-4">
            {featuredCats.map((c, i) => {
              const count = countsByCat[c.slug] || 0;
              const isHeroTile = i === 0;
              const isWide = i === 1 || i === 4;
              return (
                <Link
                  key={c.slug}
                  href={`/${c.slug}/`}
                  className={`card spot group flex flex-col p-6 ${
                    isHeroTile
                      ? "spot-dark border-transparent bg-gradient-to-br from-[#070b14] via-[#0e2238] to-[#083344] text-white md:col-span-2 lg:row-span-2"
                      : ""
                  } ${isWide ? "lg:col-span-2" : ""}`}
                  data-reveal
                  data-reveal-delay={String(i % 4)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${
                        isHeroTile
                          ? "bg-cyan-400/20 text-cyan-300"
                          : "bg-slate-100 text-cyan-800"
                      }`}
                    >
                      {c.shortName}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        isHeroTile ? "text-amber-300" : "text-slate-500"
                      }`}
                    >
                      {count} guías
                    </span>
                  </div>
                  <h3
                    className={`mt-4 font-display font-extrabold leading-tight ${
                      isHeroTile ? "text-2xl sm:text-3xl text-white" : "text-xl text-slate-900"
                    }`}
                  >
                    {c.name}
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isHeroTile ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {c.description}
                  </p>
                  <span
                    className={`mt-auto pt-5 text-xs font-extrabold ${
                      isHeroTile ? "text-cyan-300" : "text-cyan-700"
                    }`}
                  >
                    Entrar al silo →
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 6. Most Consulted Guides & Troubleshooting Leaders */}
        {topGuides.length > 0 && (
          <section className="border-y border-slate-200 bg-slate-50 py-20">
            <div className="wrap">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <span className="eyebrow" data-reveal>
                    Guías Más Consultadas
                  </span>
                  <SplitHeading
                    text="Soluciones técnicas y"
                    accent={{ text: "comparativas clave", className: "text-cyan-700" }}
                    className="section-title mt-2"
                  />
                </div>
                <Link href="/problemas/" className="btn btn-ghost text-xs sm:text-sm">
                  Ver centro de fallos →
                </Link>
              </div>
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {topGuides.map((art) => (
                  <ArticleCard key={art.path} article={art} category={catMap[art.category]} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 7. E-E-A-T Methodology + Home FAQs */}
        <section className="wrap py-20">
          <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <span className="eyebrow" data-reveal>
                Metodología Independiente
              </span>
              <h2 className="section-title mt-2 text-slate-950">
                Cómo evaluamos cada estabilizador y soporte
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                No replicamos fichas de marketing ni inventamos valoraciones con estrellas.
                Analizamos parámetros medibles que impactan tu grabación diaria: margen de torque
                con teléfonos pesados, paridad real entre iOS y Android, resistencia de abrazaderas
                y protección mecánica del estabilizador óptico OIS.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/sobre-nosotros/" className="btn btn-ghost text-sm">
                  Leer metodología completa
                </Link>
                <Link href="/aviso-afiliados-amazon/" className="btn btn-ghost text-sm">
                  Transparencia de afiliados
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              {HOME_FAQS.map((f, i) => (
                <details
                  key={f.q}
                  open={i === 0}
                  className="group rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-slate-900">
                    <span>{f.q}</span>
                    <span className="text-cyan-600 transition-transform group-open:rotate-45 text-xl leading-none">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
