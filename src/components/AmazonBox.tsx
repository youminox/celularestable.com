"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
  saveUserAmazonRegion,
  type AmazonStoreRegion,
  type ProductRecommendation,
} from "@/lib/amazon";
import { AMAZON_DISCLOSURE } from "@/lib/site";

export default function AmazonBox({
  products,
  title = "Modelos analizados y ofertas verificadas en Amazon",
  compact = false,
}: {
  products: ProductRecommendation[];
  title?: string;
  compact?: boolean;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const switchRegion = (r: AmazonStoreRegion) => {
    setRegion(r);
    saveUserAmazonRegion(r);
  };

  if (!products || products.length === 0) return null;
  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <section
      aria-label="Recomendaciones en Amazon"
      className="my-10 rounded-3xl border border-amber-300/70 bg-gradient-to-br from-amber-50/70 via-white to-slate-50 p-5 sm:p-7 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/80 pb-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-amber-700">
            Selección Técnica Verificada
          </p>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-slate-900">
            {title}
          </h2>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 shadow-2xs">
          <span className="pr-1 text-slate-400">Tienda:</span>
          <button
            type="button"
            onClick={() => switchRegion("ES")}
            className={`rounded-full px-2.5 py-0.5 transition cursor-pointer ${
              region === "ES" ? "bg-amber-500 text-slate-950 font-extrabold" : "hover:text-slate-900"
            }`}
          >
            🇪🇸 España
          </button>
          <button
            type="button"
            onClick={() => switchRegion("US")}
            className={`rounded-full px-2.5 py-0.5 transition cursor-pointer ${
              region === "US" ? "bg-amber-500 text-slate-950 font-extrabold" : "hover:text-slate-900"
            }`}
          >
            🇺🇸 USA / LatAm
          </button>
        </div>
      </div>

      <div className={`mt-6 grid gap-5 ${compact ? "md:grid-cols-2" : "grid-cols-1"}`}>
        {products.map((p, idx) => {
          const href = buildAmazonSearchUrl(p, region);
          return (
            <article
              key={`${p.name}-${idx}`}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-amber-400/80"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  {p.badge && (
                    <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                      {p.badge}
                    </span>
                  )}
                  <h3 className="mt-2 font-display text-lg sm:text-xl font-extrabold text-slate-900">
                    {idx + 1}. {p.name}
                  </h3>
                  {p.idealFor && (
                    <p className="mt-1 text-xs font-semibold text-cyan-800">
                      Perfil ideal: {p.idealFor}
                    </p>
                  )}
                </div>

                <a
                  href={href}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition hover:from-amber-300 hover:to-amber-400"
                >
                  Ver precio en {storeName}
                  <span aria-hidden>↗</span>
                </a>
              </div>

              {p.summary && (
                <p className="mt-3 text-sm leading-relaxed text-slate-700">{p.summary}</p>
              )}

              {p.specs && Object.keys(p.specs).length > 0 && (
                <dl className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {Object.entries(p.specs).map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {k}
                      </dt>
                      <dd className="mt-0.5 text-xs font-bold text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {!compact && ((p.pros && p.pros.length > 0) || (p.cons && p.cons.length > 0)) && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {p.pros && p.pros.length > 0 && (
                    <div className="rounded-xl bg-emerald-50/70 p-3.5 border border-emerald-200/70">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                        Puntos fuertes
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {p.pros.map((pro) => (
                          <li key={pro} className="flex items-start gap-1.5">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {p.cons && p.cons.length > 0 && (
                    <div className="rounded-xl bg-rose-50/70 p-3.5 border border-rose-200/70">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                        Aspectos a considerar
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {p.cons.map((con) => (
                          <li key={con} className="flex items-start gap-1.5">
                            <span className="text-rose-600 font-bold">−</span>
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">{AMAZON_DISCLOSURE}</p>
    </section>
  );
}
