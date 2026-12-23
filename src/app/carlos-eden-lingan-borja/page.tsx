import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular y Director Editorial | CelularEstable",
  description:
    "Página oficial de propiedad, transparencia editorial y trayectoria empresarial de CARLOS EDEN LINGAN BORJA (Charlie Lingan), fundador y titular de celularestable.com.",
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
  openGraph: {
    title: "Carlos Eden Lingan Borja (Charlie Lingan) | CelularEstable",
    description:
      "Conoce al propietario legal y director editorial detrás de CelularEstable.com: propósito técnico en gimbals y video móvil, trayectoria empresarial y contacto oficial.",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    type: "profile",
  },
};

const CREDENTIALS = [
  {
    name: "You Minox",
    area: "Comercio Digital y Desarrollo de Marca",
    description:
      "Proyecto empresarial enfocado en selección rigurosa de producto, documentación transparente y crecimiento digital sostenible.",
  },
  {
    name: "Venzzio",
    area: "Operaciones Comerciales y Retail",
    description:
      "Marca consolidada orientada a ofrecer soluciones prácticas para el consumidor bajo estándares claros de calidad y cumplimiento.",
  },
  {
    name: "Proflimsa",
    area: "Gestión Operativa y Suministro",
    description:
      "Iniciativa comercial de trayectoria probada en control de calidad de materiales, logística confiable y relación directa con clientes.",
  },
];

export default function PropietarioPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `Carlos Eden Lingan Borja — Propietario Legal y Director Editorial de ${SITE_NAME}`,
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      jobTitle: "Fundador, Propietario Legal y Director Editorial",
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />
      <Header variant="dark" />
      <main className="pb-20">
        {/* Layout Variant 1: Classic Dark Tech Hero + Structured Editorial Sections */}
        <section className="relative overflow-hidden bg-[#070b14] text-white pt-10 pb-14 border-b border-slate-800">
          <div className="hero-grid" aria-hidden="true" />
          <div className="wrap relative z-10 max-w-4xl">
            <nav aria-label="Migas de pan" className="mb-5 text-xs sm:text-sm text-slate-400">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li className="flex items-center gap-1.5">
                  <Link href="/" className="hover:text-cyan-300 transition-colors font-medium">
                    Inicio
                  </Link>
                </li>
                <li className="flex items-center gap-1.5">
                  <span aria-hidden className="text-slate-600">/</span>
                  <span className="font-semibold text-slate-200" aria-current="page">
                    Carlos Eden Lingan Borja
                  </span>
                </li>
              </ol>
            </nav>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.15em] text-cyan-300">
              Titularidad Oficial · Transparencia E-E-A-T
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              CARLOS EDEN LINGAN BORJA{" "}
              <span className="text-gradient">(Charlie Lingan)</span>
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300">
              El portal <strong className="text-white">celularestable.com</strong> es propiedad de{" "}
              <strong className="text-white">
                CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
              </strong>
              , fundador, titular legal y director editorial responsable del proyecto. Esta página
              garantiza transparencia plena sobre quién respalda nuestras guías técnicas, en
              estricto cumplimiento con las políticas de{" "}
              <strong className="text-white">Google AdSense</strong>, el{" "}
              <strong className="text-white">Acuerdo Operativo de Amazon Afiliados</strong> y los
              estándares <strong className="text-white">E-E-A-T</strong> de Google.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a href="mailto:info@charlielingan.com" className="btn btn-primary">
                Escribir a info@charlielingan.com
              </a>
              <Link href="/sobre-nosotros/" className="btn btn-glass">
                Metodología de Análisis
              </Link>
              <Link href="/aviso-afiliados-amazon/" className="btn btn-glass">
                Política de Afiliados
              </Link>
            </div>
          </div>
        </section>

        <div className="wrap max-w-4xl pt-12 space-y-10">
          {/* Propósito real adaptado al nicho */}
          <section className="card p-7 sm:p-9 space-y-4">
            <span className="eyebrow">Propósito Editorial · Video Móvil Real</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Por qué nace CelularEstable.com
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              Elegir un estabilizador o un soporte para grabar con smartphone suele frustrar a
              creadores y aficionados por igual: las fichas comerciales rara vez advierten si un
              gimbal de 3 ejes vibra al montar un iPhone Pro Max con funda y filtro ND, qué funciones
              de seguimiento quedan recortadas en Android frente a iOS o por qué un soporte barato de
              manillar termina dañando el estabilizador óptico (OIS) de la cámara en motocicleta.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              <strong>CelularEstable.com</strong> fue diseñado para resolver esas dudas concretas con
              comparativas técnicas verificables sobre gimbals de 3 ejes, trípodes con seguimiento
              IA 360°, soportes antivibración para moto y bicicleta, jaulas de cine móvil, micrófonos
              y kits de iluminación. Nuestro objetivo es brindar datos claros de carga útil en
              gramos, compatibilidad real y soluciones prácticas de calibración que te ahorren tiempo
              y compras equivocadas.
            </p>
            <div className="grid gap-4 pt-3 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-extrabold uppercase tracking-wider text-cyan-700">Payload Real</p>
                <p className="mt-1.5 text-slate-600 leading-relaxed">
                  Calculamos peso real con funda, lentes y receptor inalámbrico antes de recomendar un gimbal.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-extrabold uppercase tracking-wider text-cyan-700">iPhone y Android</p>
                <p className="mt-1.5 text-slate-600 leading-relaxed">
                  Documentamos diferencias reales entre apps oficiales, DockKit y módulos IA autónomos.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-extrabold uppercase tracking-wider text-cyan-700">Criterio Propio</p>
                <p className="mt-1.5 text-slate-600 leading-relaxed">
                  Sin rankings pagados por marcas; transparencia total en AdSense y Amazon Afiliados.
                </p>
              </div>
            </div>
          </section>

          {/* Trayectoria empresarial */}
          <section className="card p-7 sm:p-9 space-y-5">
            <span className="eyebrow">Credenciales Profesionales</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Trayectoria Empresarial y Dirección de Proyectos
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              Charlie Lingan es emprendedor digital y constructor de marcas consolidadas, con
              experiencia directa en desarrollo comercial, validación técnica de productos y gestión
              de ecosistemas web orientados al usuario. Su recorrido empresarial incluye marcas y
              operaciones de referencia como <strong>You Minox</strong>, <strong>Venzzio</strong> y{" "}
              <strong>Proflimsa</strong>, cuya disciplina operativa sustenta el rigor editorial y la
              honestidad comercial de este sitio.
            </p>

            <div className="grid gap-4 md:grid-cols-3 pt-1">
              {CREDENTIALS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-slate-200 bg-slate-50/90 p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-700">
                      {item.area}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-extrabold text-slate-950">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Referencia editorial + único enlace externo dofollow */}
          <section className="card p-7 sm:p-9 space-y-4">
            <span className="eyebrow">Identidad y Respaldo Oficial</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Transparencia, Independencia y Portafolio del Autor
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              Cada comparativa, verificador de compatibilidad y guía de calibración publicada en{" "}
              <strong>celularestable.com</strong> se mantiene de forma independiente gracias a
              Google AdSense y a comisiones por compras cualificadas a través del Programa de
              Afiliados de Amazon, sin incrementar jamás el precio final para el lector. Puedes
              revisar todos los términos en nuestro{" "}
              <Link
                href="/aviso-legal/"
                className="font-semibold text-cyan-700 underline underline-offset-2 hover:text-cyan-900"
              >
                Aviso Legal
              </Link>{" "}
              y en el{" "}
              <Link
                href="/aviso-afiliados-amazon/"
                className="font-semibold text-cyan-700 underline underline-offset-2 hover:text-cyan-900"
              >
                Aviso de Afiliados de Amazon
              </Link>
              .
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              Si deseas ampliar información sobre la visión profesional del fundador, su actividad
              empresarial y otros proyectos editoriales independientes, puedes visitar la{" "}
              <a
                href="https://charlielingan.com"
                className="font-semibold text-cyan-700 underline decoration-cyan-500/70 underline-offset-4 hover:text-cyan-900"
              >
                web oficial de Charlie Lingan
              </a>
              , donde se centraliza su perfil corporativo y trayectoria digital.
            </p>
          </section>

          {/* Contacto oficial directo */}
          <section className="rounded-3xl bg-[#0f172a] text-white p-7 sm:p-9 border border-slate-800">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-cyan-400">
                  Contacto Oficial Directo
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  ¿Tienes dudas, sugerencias o consultas comerciales?
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">
                  Si necesitas reportar una corrección técnica en una guía de gimbal, proponer un
                  nuevo modelo de trípode IA o soporte antivibración, o comunicarte por asuntos
                  editoriales, legales o comerciales, escríbenos directamente a{" "}
                  <a
                    href="mailto:info@charlielingan.com"
                    className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white"
                  >
                    info@charlielingan.com
                  </a>
                  .
                </p>
              </div>
              <div className="shrink-0">
                <a href="mailto:info@charlielingan.com" className="btn btn-amber">
                  Contactar ahora →
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
